"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const morgan_1 = __importDefault(require("morgan"));
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const song_routes_1 = __importDefault(require("./routes/song.routes"));
const playlist_routes_1 = __importDefault(require("./routes/playlist.routes"));
const favorite_routes_1 = __importDefault(require("./routes/favorite.routes"));
const history_routes_1 = __importDefault(require("./routes/history.routes"));
const settings_routes_1 = __importDefault(require("./routes/settings.routes"));
const upload_routes_1 = __importDefault(require("./routes/upload.routes"));
const profile_routes_1 = __importDefault(require("./routes/profile.routes"));
const user_routes_1 = __importDefault(require("./routes/user.routes"));
const app = (0, express_1.default)();
app.use((0, cors_1.default)({
    origin: [
        "http://localhost:4173", // local dev
        process.env.FRONTEND_URL,
    ],
    credentials: true,
}));
app.use(express_1.default.json());
app.use((0, morgan_1.default)("dev"));
app.use("/auth", auth_routes_1.default);
app.use("/songs", song_routes_1.default);
app.use("/playlists", playlist_routes_1.default);
app.use("/favorites", favorite_routes_1.default);
app.use("/history", history_routes_1.default);
app.use("/settings", settings_routes_1.default);
app.use("/upload", upload_routes_1.default);
app.use("/profile", profile_routes_1.default);
app.use("/user", user_routes_1.default);
app.get("/", (_req, res) => {
    res.send("🎧 Dhwani Backend Running");
});
exports.default = app;
