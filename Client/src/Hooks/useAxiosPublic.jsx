import axios from "axios";
import API_BASE_URL from "../config/apiBase";

const axiosPublic = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 20000,
});

const useAxiosPublic = () => {
  return axiosPublic;
};

export default useAxiosPublic;