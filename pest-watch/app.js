// The page object. The page's forms, the assistant's actions and the tests share it.
import { PestBoard } from "./board.js";
import { BOARD } from "./data.js";
import { CONFIG } from "./config.js";
import { CROPS, PROBLEMS } from "./crops.js";

BOARD.page_link = CONFIG.siteUrl + "/";
export const App = { page: new PestBoard(), PestBoard, BOARD, CONFIG, CROPS, PROBLEMS };
