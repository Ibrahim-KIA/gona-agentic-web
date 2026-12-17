// The page object. The page's forms, the assistant's actions and the tests share it.
import { AgroShop } from "./shop.js";
import { SHOP, PRODUCTS } from "./data.js";
import { CONFIG } from "./config.js";

SHOP.page_link = CONFIG.siteUrl + "/";
export const App = { page: new AgroShop(), AgroShop, SHOP, PRODUCTS, CONFIG };
