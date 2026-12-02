import useAxiosSecure from "../../../../Hooks/useAxiosSecure";
import { FaEye, FaTrashAlt } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useMemo, useState } from "react";
import Swal from "sweetalert2";

const ManageOrdersTable = ({
  orders,
  refetch,
  statusFilter: externalStatusFilter,
  onStatusFilterChange,
}) => {
  const axiosSecure = useAxiosSecure();
  const navigate = useNavigate();
  const [selectedIds, setSelectedIds] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [internalStatusFilter, setInternalStatusFilter] = useState("all");
  const statusFilter = externalStatusFilter ?? internalStatusFilter;
  const setStatusFilter = onStatusFilterChange ?? setInternalStatusFilter;
  const [dateFilter, setDateFilter] = useState("all");
  const [sortFilter, setSortFilter] = useState("newest");
  const [selectedDate, setSelectedDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(15);
  const [now, setNow] = useState(() => Date.now());

  const sortedOrders = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();

    const filtered = orders.filter((order) => {
      const orderStatus = order.status?.toLowerCase() || "";

      if (statusFilter !== "all" && orderStatus !== statusFilter) {
        return false;
      }

      const orderTimeMs = new Date(order.orderTime).getTime();
      if (dateFilter === "today") {
        const today = new Date();
        const orderDate = new Date(orderTimeMs);
        if (
          orderDate.getFullYear() !== today.getFullYear() ||
          orderDate.getMonth() !== today.getMonth() ||
          orderDate.getDate() !== today.getDate()
        ) {
          return false;
        }
      } else if (dateFilter === "7days") {
        if (!Number.isFinite(orderTimeMs) || now - orderTimeMs > 7 * 24 * 60 * 60 * 1000) {
          return false;
        }
      } else if (dateFilter === "30days") {
        if (!Number.isFinite(orderTimeMs) || now - orderTimeMs > 30 * 24 * 60 * 60 * 1000) {
          return false;
        }
      }

      if (selectedDate) {
        const start = new Date(`${selectedDate}T00:00:00`).getTime();
        const end = new Date(`${selectedDate}T23:59:59`).getTime();
        if (!Number.isFinite(orderTimeMs) || orderTimeMs < start || orderTimeMs > end) {
          return false;
        }
      }

      if (normalizedSearch) {
        const searchSource = [
          order._id,
          order.userName,
          order.userEmail,
          ...(Array.isArray(order.items) ? order.items.map((item) => item?.name) : []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        if (!searchSource.includes(normalizedSearch)) {
          return false;
        }
      }

      return true;
    });

    return filtered.sort((a, b) => {
      if (sortFilter === "oldest") return new Date(a.orderTime) - new Date(b.orderTime);
      if (sortFilter === "amount-high") return Number(b.totalPrice ?? 0) - Number(a.totalPrice ?? 0);
      if (sortFilter === "amount-low") return Number(a.totalPrice ?? 0) - Number(b.totalPrice ?? 0);
      return new Date(b.orderTime) - new Date(a.orderTime);
    });
  }, [orders, searchText, statusFilter, dateFilter, sortFilter, selectedDate, now]);

  const totalPages = Math.max(Math.ceil(sortedOrders.length / rowsPerPage), 1);
  const safePage = Math.min(currentPage, totalPages);

  const paginatedOrders = useMemo(() => {
    const start = (safePage - 1) * rowsPerPage;
    return sortedOrders.slice(start, start + rowsPerPage);
  }, [sortedOrders, safePage, rowsPerPage]);

  const allSelected =
    paginatedOrders.length > 0 &&
    paginatedOrders.every((o) => selectedIds.includes(o._id));

  const toggleSelect = (orderId) => {
    setSelectedIds((prev) =>
      prev.includes(orderId)
        ? prev.filter((id) => id !== orderId)
        : [...prev, orderId]
    );
  };

  const toggleSelectAll = () => {
    if (allSelected) {
      const currentPageIds = paginatedOrders.map((o) => o._id);
      setSelectedIds((prev) => prev.filter((id) => !currentPageIds.includes(id)));
    } else {
      const currentPageIds = paginatedOrders.map((o) => o._id);
      setSelectedIds((prev) => [...new Set([...prev, ...currentPageIds])]);
    }
  };

  /* ================= STATUS STYLE ================= */
  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return "bg-persimmon/15 text-persimmon";
      case "processing":
        return "bg-pale-sage text-matcha";
      case "delivered":
        return "bg-matcha text-white";
      case "returned":
        return "bg-soft-stone text-moss";
      case "cancelled":
        return "bg-persimmon text-white";
      default:
        return "bg-soft-stone text-olive";
    }
  };

  /* ================= DELETE ORDER (ONLY CANCELLED) ================= */
  const handleDeleteOrder = async (order) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "This order will be permanently deleted!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#D95D39",
      cancelButtonColor: "#666C63",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {
      await axiosSecure.delete(`/orders/${order._id}`);

      Swal.fire({
        icon: "success",
        title: "Deleted!",
        text: "Cancelled order has been deleted successfully.",
        timer: 1500,
        showConfirmButton: false,
      });

      refetch();
    } catch {
      Swal.fire({
        icon: "error",
        title: "Failed!",
        text: "Failed to delete order. Please try again.",
      });
    }
  };

  /* ================= BULK DELETE (CANCELLED ONLY) ================= */
  const handleBulkDelete = async () => {
    const deletableIds = [...selectedIds];

    if (deletableIds.length === 0) {
      return Swal.fire({
        icon: "warning",
        title: "No orders selected",
        text: "Please select at least one order.",
        confirmButtonColor: "#3B593F",
      });
    }

    const result = await Swal.fire({
      title: "Delete selected orders?",
      text: `You are deleting ${deletableIds.length} cancelled order(s). This cannot be undone.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#D95D39",
      cancelButtonColor: "#666C63",
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {
      await Promise.all(
        deletableIds.map((id) => axiosSecure.delete(`/orders/${id}`))
      );

      Swal.fire({
        icon: "success",
        title: "Deleted",
        text: "Selected cancelled orders deleted successfully.",
        timer: 1500,
        showConfirmButton: false,
      });

      setSelectedIds((prev) =>
        prev.filter((id) => !deletableIds.includes(id))
      );
      refetch();
    } catch {
      Swal.fire({
        icon: "error",
        title: "Failed",
        text: "Failed to delete selected orders.",
      });
    }
  };

  /* ================= DATE FORMAT ================= */
  const formatDateTime = (time) =>
    new Date(time).toLocaleString("en-BD", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

  /* ================= TEXT SHORTENER ================= */
  const truncateText = (text, maxLength = 22) => {
    if (!text) return "";
    return text.length > maxLength
      ? text.slice(0, maxLength) + "…"
      : text;
  };

  /* ================= PRODUCT NAME LOGIC ================= */
  const getProductNames = (order) => {
    if (!order.items || order.items.length === 0) return "N/A";

    const firstProductName = truncateText(order.items[0].name);

    if (order.items.length === 1) {
      return firstProductName;
    }

    return `${firstProductName} and ${order.items.length - 1} more`;
  };

  return (
    <div className="flex flex-col min-h-[80vh]">
      <div className="mb-3 rounded-xl border border-warm-stone bg-soft-stone p-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-6">
          <input
            type="text"
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search name, email, product..."
            className="w-full rounded-md border border-warm-stone bg-warm-white px-3 py-2 text-sm text-moss outline-none focus:border-matcha focus:ring-4 focus:ring-matcha/16"
          />

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full rounded-md border border-warm-stone bg-warm-white px-3 py-2 text-sm text-moss outline-none focus:border-matcha focus:ring-4 focus:ring-matcha/16"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="delivered">Delivered</option>
            <option value="returned">Returned</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setNow(Date.now());
              setCurrentPage(1);
            }}
            className="w-full rounded-md border border-warm-stone bg-warm-white px-3 py-2 text-sm text-moss outline-none focus:border-matcha focus:ring-4 focus:ring-matcha/16"
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
          </select>

          <select
            value={sortFilter}
            onChange={(e) => {
              setSortFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full rounded-md border border-warm-stone bg-warm-white px-3 py-2 text-sm text-moss outline-none focus:border-matcha focus:ring-4 focus:ring-matcha/16"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="amount-high">Amount High-Low</option>
            <option value="amount-low">Amount Low-High</option>
          </select>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Date"
            className="w-full rounded-md border border-warm-stone bg-warm-white px-3 py-2 text-sm text-moss outline-none focus:border-matcha focus:ring-4 focus:ring-matcha/16"
          />

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setSearchText("");
                setStatusFilter("all");
                setDateFilter("all");
                setSortFilter("newest");
                setSelectedDate("");
                setRowsPerPage(15);
                setCurrentPage(1);
                setSelectedIds([]);
              }}
              className="w-full whitespace-nowrap rounded-md border border-warm-stone bg-warm-white px-3 py-2 text-sm font-medium text-moss hover:bg-pale-sage transition-colors cursor-pointer"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      <div className="mb-3 flex flex-col items-start justify-between gap-3 rounded-xl border border-warm-stone bg-soft-stone px-3 py-2 sm:flex-row sm:items-center">
        <div className="text-sm text-moss">
          Selected:{" "}
          <span className="font-semibold text-matcha">
            {selectedIds.length}
          </span>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
          <button
            onClick={toggleSelectAll}
            disabled={paginatedOrders.length === 0}
            className={`w-full rounded border px-3 py-1.5 text-sm sm:w-auto transition-colors ${
              paginatedOrders.length === 0
                ? "border-warm-stone text-olive cursor-not-allowed opacity-60"
                : "border-matcha bg-warm-white text-matcha hover:bg-pale-sage cursor-pointer"
            }`}
          >
            {allSelected ? "Unselect All" : "Select All"}
          </button>

          <button
            onClick={handleBulkDelete}
            disabled={selectedIds.length === 0}
            className={`w-full rounded px-3 py-1.5 text-sm sm:w-auto transition-colors ${
              selectedIds.length === 0
                ? "bg-warm-white border border-warm-stone text-olive cursor-not-allowed opacity-60"
                : "bg-persimmon text-white hover:bg-persimmon-hover cursor-pointer"
            }`}
          >
            Delete Selected
          </button>
        </div>
      </div>

      {/* ================= DESKTOP ================= */}
      <div className="hidden md:block overflow-x-auto border border-warm-stone rounded-xl">
        <div className="grid grid-cols-12 border-b border-warm-stone bg-soft-stone px-3 py-3 text-xs font-semibold uppercase tracking-wide text-moss">
          <div className="col-span-1 text-center">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={toggleSelectAll}
              disabled={paginatedOrders.length === 0}
              className="accent-matcha"
            />
          </div>
          <div className="col-span-3">Customer</div>
          <div className="col-span-3">Product</div>
          <div className="col-span-2 text-center">Date</div>
          <div className="col-span-1 text-center">Status</div>
          <div className="col-span-2 text-center">Action</div>
        </div>

        {paginatedOrders.map((order) => {
          const isSelected = selectedIds.includes(order._id);

          return (
            <div
              key={order._id}
              className="grid grid-cols-12 items-center border-b last:border-b-0 border-warm-stone px-3 py-4 text-sm hover:bg-oat/50 transition-colors"
            >
              {/* SELECT */}
              <div className="col-span-1 flex justify-center">
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => toggleSelect(order._id)}
                  title="Select order"
                  className="accent-matcha"
                />
              </div>

              {/* CUSTOMER */}
              <div className="col-span-3">
                <p className="font-medium text-moss">
                  {order.userName || "Unknown User"}
                </p>
                <p className="text-sm font-bold text-matcha">
                  ৳ {order.totalPrice}
                </p>
              </div>

              {/* PRODUCT */}
              <div className="col-span-3">
                <p
                  className="font-medium text-moss truncate"
                  title={order.items?.[0]?.name}
                >
                  {getProductNames(order)}
                </p>
              </div>

              {/* DATE */}
              <div className="col-span-2 text-center text-xs text-olive">
                {formatDateTime(order.orderTime)}
              </div>

              {/* STATUS */}
              <div className="col-span-1 text-center">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(
                    order.status
                  )}`}
                >
                  {order.status}
                </span>
              </div>

              {/* ACTION */}
              <div className="col-span-2 flex items-center justify-center gap-4">
                <button
                  onClick={() =>
                    navigate(`/admin/manage-orders/${order._id}`, {
                      state: order,
                    })
                  }
                  className="text-matcha hover:text-matcha-hover cursor-pointer"
                  title="View order details"
                >
                  <FaEye />
                </button>

                <button
                  onClick={() => handleDeleteOrder(order)}
                  className="text-persimmon hover:text-persimmon-hover cursor-pointer"
                  title="Delete order"
                >
                  <FaTrashAlt />
                </button>
              </div>
            </div>
          );
        })}
        {sortedOrders.length === 0 && (
          <div className="py-8 text-center text-sm text-olive">
            No orders match current filters.
          </div>
        )}
      </div>

      {/* ================= MOBILE ================= */}
      <div className="md:hidden space-y-4">
        {paginatedOrders.map((order) => {
          const isSelected = selectedIds.includes(order._id);

          return (
            <div
              key={order._id}
              className="border border-warm-stone bg-warm-white rounded-lg p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-olive">Select</span>
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => toggleSelect(order._id)}
                  className="accent-matcha"
                />
              </div>

              <div>
                <p className="font-medium text-moss">
                  {order.userName || "Unknown User"}
                </p>
                <p className="text-sm font-bold text-matcha">
                  ৳ {order.totalPrice}
                </p>
              </div>

              <div className="text-sm">
                <span className="text-olive">Product: </span>
                <span
                  className="font-medium text-moss"
                  title={order.items?.[0]?.name}
                >
                  {getProductNames(order)}
                </span>
              </div>

              <div className="flex justify-between text-xs text-olive">
                <span>Date</span>
                <span>{formatDateTime(order.orderTime)}</span>
              </div>

              <div className="flex justify-between items-center text-xs">
                <span className="text-olive">Status</span>
                <span
                  className={`px-2 py-1 rounded ${getStatusStyle(
                    order.status
                  )}`}
                >
                  {order.status}
                </span>
              </div>

              <div className="flex justify-end gap-4 border-t border-warm-stone pt-2">
                <button
                  onClick={() =>
                    navigate(`/admin/manage-orders/${order._id}`, {
                      state: order,
                    })
                  }
                  className="text-matcha"
                >
                  <FaEye />
                </button>

                <button
                  onClick={() => handleDeleteOrder(order)}
                  className="text-persimmon"
                >
                  <FaTrashAlt />
                </button>
              </div>
            </div>
          );
        })}
        {sortedOrders.length === 0 && (
          <div className="rounded-lg border border-warm-stone bg-warm-white p-4 text-center text-sm text-olive">
            No orders match current filters.
          </div>
        )}
      </div>

      {sortedOrders.length > 0 && (
        <div className="mt-5 flex flex-col items-stretch justify-between gap-3 rounded-xl border border-warm-stone bg-soft-stone px-3 py-3 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <p className="rounded-md border border-warm-stone bg-warm-white px-2 py-1 text-xs font-medium text-moss">
              Showing {(safePage - 1) * rowsPerPage + 1}-
              {Math.min(safePage * rowsPerPage, sortedOrders.length)} of {sortedOrders.length}
            </p>
            <select
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setCurrentPage(1);
                setSelectedIds([]);
              }}
              className="w-full rounded-md border border-warm-stone bg-warm-white px-2 py-1 text-xs font-medium text-moss outline-none focus:border-matcha sm:w-auto"
            >
              <option value={5}>5 / page</option>
              <option value={15}>15 / page</option>
              <option value={50}>50 / page</option>
            </select>
          </div>

          <div className="flex max-w-full items-center gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setCurrentPage(Math.max(safePage - 1, 1))}
              disabled={safePage === 1}
              className={`rounded-md border px-3 py-1.5 text-sm whitespace-nowrap transition-colors ${
                safePage === 1
                  ? "cursor-not-allowed border-warm-stone bg-warm-white text-olive opacity-60"
                  : "border-matcha bg-matcha text-white hover:bg-matcha-hover cursor-pointer"
              }`}
            >
              Prev
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .slice(Math.max(safePage - 2, 0), Math.max(safePage - 2, 0) + 5)
              .map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`h-8 min-w-8 rounded-md px-2 text-sm whitespace-nowrap transition-colors cursor-pointer ${
                    safePage === page
                      ? "bg-matcha text-white font-semibold"
                      : "border border-warm-stone bg-warm-white text-moss hover:bg-pale-sage"
                  }`}
                >
                  {page}
                </button>
              ))}

            <button
              onClick={() => setCurrentPage(Math.min(safePage + 1, totalPages))}
              disabled={safePage === totalPages}
              className={`rounded-md border px-3 py-1.5 text-sm whitespace-nowrap transition-colors ${
                safePage === totalPages
                  ? "cursor-not-allowed border-warm-stone bg-warm-white text-olive opacity-60"
                  : "border-matcha bg-matcha text-white hover:bg-matcha-hover cursor-pointer"
              }`}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageOrdersTable;
