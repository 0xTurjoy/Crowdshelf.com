import BannerImage2 from "../../assets/Banner/BannerImage2.jpg";
import CampaignBannerSlot from "./CampaignBannerSlot";

const Banner2 = () => (
  <CampaignBannerSlot
    spot="banner-2"
    fallbackImage={BannerImage2}
    fallbackAlt="CrowdShelf Seasonal Campaign Offer"
  />
);

export default Banner2;
