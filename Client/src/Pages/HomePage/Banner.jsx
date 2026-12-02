import BannerImage from "../../assets/Banner/BannerImage.jpg";
import CampaignBannerSlot from "./CampaignBannerSlot";

const Banner = () => (
  <CampaignBannerSlot
    spot="banner-1"
    fallbackImage={BannerImage}
    fallbackAlt="CrowdShelf Mid-Page Promotional Offer"
  />
);

export default Banner;
