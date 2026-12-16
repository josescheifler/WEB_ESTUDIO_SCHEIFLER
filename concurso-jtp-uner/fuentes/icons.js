// Renders react-icons to PNG files in img/ (white glyphs for colored circles, colored glyphs for light cards)
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa");
const path = require("path");
const D = path.join(__dirname, "img");

const ICONS = {
  store: "FaStore", bank: "FaUniversity", chart: "FaChartBar", talk: "FaComments",
  key: "FaKey", target: "FaBullseye", redo: "FaRedoAlt", usercheck: "FaUserCheck",
  transfer: "FaExchangeAlt", search: "FaSearch", clipboard: "FaClipboardList", mic: "FaMicrophone",
  compass: "FaCompass", users: "FaUsers", laptop: "FaLaptop", invoice: "FaFileInvoiceDollar",
  calc: "FaCalculator", sign: "FaFileSignature", mask: "FaUserSecret", lock: "FaLock",
  hands: "FaHandshake", clock: "FaClock", file: "FaFileAlt", citrus: "FaLemon", shop: "FaShoppingBag",
  layers: "FaLayerGroup", route: "FaRoute", balance: "FaBalanceScale", tools: "FaTools",
};
const COLORS = { w: "#FFFFFF", g: "#1F4E3D", b: "#2F6690", o: "#D9822B" };

(async () => {
  for (const [k, name] of Object.entries(ICONS)) {
    if (!fa[name]) { console.log("missing", name); continue; }
    for (const [ck, col] of Object.entries(COLORS)) {
      const svg = renderToStaticMarkup(React.createElement(fa[name], { color: col, size: 256 }));
      await sharp(Buffer.from(svg)).resize(256, 256, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile(path.join(D, `i_${k}_${ck}.png`));
    }
  }
  console.log("icons ok");
})();
