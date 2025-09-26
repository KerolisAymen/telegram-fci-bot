"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var telegraf_1 = require("telegraf");
var fs = require("fs");
var dotenv = require("dotenv");
dotenv.config();
var studentsFile = fs.readFileSync("students.json", "utf-8");
var students = JSON.parse(studentsFile);
var allowedFile = fs.readFileSync("allowed.json", "utf-8");
var allowedUsers = JSON.parse(allowedFile);
var GROUP_INVITE_LINK = process.env.GROUP_INVITE_LINK;
var GROUP_CHAT_ID = process.env.GROUP_CHAT_ID;
var ADMINS = [815802770, 8101415734];
// console.log(typeof(GROUP_CHAT_ID))
// console.log(typeof(GROUP_INVITE_LINK))
// Scene definitions
var mainMenuScene = new telegraf_1.Scenes.BaseScene('MAIN_MENU');
var nationalIdScene = new telegraf_1.Scenes.BaseScene('NATIONAL_ID');
var phoneVerificationScene = new telegraf_1.Scenes.BaseScene('PHONE_VERIFICATION');
var addPhoneScene = new telegraf_1.Scenes.BaseScene('ADD_PHONE');
// Create scene manager
var stage = new telegraf_1.Scenes.Stage([
    mainMenuScene,
    nationalIdScene,
    phoneVerificationScene,
    addPhoneScene
]);
var bot = new telegraf_1.Telegraf('' + process.env.BOT_TOKEN);
// Main Menu Scene
mainMenuScene.enter(function (ctx) {
    ctx.reply("👋 اهلا بيك! من فضلك اختار انت عايز تعمل ايه:", telegraf_1.Markup.keyboard([
        ["ايميل و باسورد منصة ابن الهيثم", "دخول جروب الفرقه الاولى 2025"]
    ]).resize().oneTime());
});
mainMenuScene.hears("ايميل و باسورد منصة ابن الهيثم", function (ctx) {
    ctx.scene.enter('NATIONAL_ID');
});
mainMenuScene.hears("دخول جروب الفرقه الاولى 2025", function (ctx) {
    ctx.scene.enter('PHONE_VERIFICATION');
});
mainMenuScene.hears("add", function (ctx) {
    var userId = ctx.from.id;
    if (!ADMINS.includes(userId)) {
        return ctx.reply("❌ أنت مش مسموح لك تضيف أرقام.");
    }
    ctx.scene.enter('ADD_PHONE');
});
// National ID Scene
nationalIdScene.enter(function (ctx) {
    ctx.reply("✍️ من فضلك اكتب رقمك القومي:");
});
nationalIdScene.on('text', function (ctx) {
    var text = ctx.message.text;
    var index = students.findIndex(function (s) { return s.nationalId === text; });
    if (index !== -1) {
        if (!students[index].isViewed) {
            ctx.reply("\u0627\u0644\u0627\u0633\u0645: ".concat(students[index].name, "\n") +
                "\u0627\u0644\u0628\u0631\u0646\u0627\u0645\u062C: ".concat(students[index].program, "\n") +
                "\u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645: ".concat(students[index].username, "\n") +
                "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631: ".concat(students[index].password));
            students[index].isViewed = true;
            fs.writeFileSync("students.json", JSON.stringify(students, null, 2));
        }
        else {
            ctx.reply("❌ انت استلمت بياناتك قبل كده.");
        }
    }
    else {
        ctx.reply("❌ الرقم القومي غلط أو مش موجود على السيستم.");
    }
    ctx.scene.enter('MAIN_MENU');
});
phoneVerificationScene.enter(function (ctx) {
    ctx.reply("يرجى مشاركة رقم التيليفون الخاص بك:", telegraf_1.Markup.keyboard([
        telegraf_1.Markup.button.contactRequest("مشاركة رقم التيليفون")
    ]).resize().oneTime());
});
phoneVerificationScene.on("contact", function (ctx) { return __awaiter(void 0, void 0, void 0, function () {
    var phone, userId, index, allowedUser, existingUserIndex;
    return __generator(this, function (_a) {
        phone = ctx.message.contact.phone_number.replace(/\s+/g, "");
        userId = ctx.from.id;
        index = allowedUsers.findIndex(function (u) { return phone.endsWith(u.phone.slice(-10)); });
        if (index === -1) {
            ctx.reply("❌ رقم التليفون مش موجود في القائمة المسموحة.");
            return [2 /*return*/, ctx.scene.enter('MAIN_MENU')];
        }
        allowedUser = allowedUsers[index];
        // الرقم مربوط بحساب تليجرام آخر
        if (allowedUser.telegramId && allowedUser.telegramId !== userId) {
            ctx.reply("❌ رقم التليفون مربوط بحساب تليجرام تاني.");
            return [2 /*return*/, ctx.scene.enter('MAIN_MENU')];
        }
        existingUserIndex = allowedUsers.findIndex(function (u) { return u.telegramId === userId; });
        if (existingUserIndex !== -1 && existingUserIndex !== index) {
            ctx.reply("❌ حساب التليجرام بتاعك مربوط برقم تليفون تاني.");
            return [2 /*return*/, ctx.scene.enter('MAIN_MENU')];
        }
        // ربط الرقم بالحساب الحالي
        allowedUsers[index].telegramId = userId;
        fs.writeFileSync("allowed.json", JSON.stringify(allowedUsers, null, 2));
        ctx.reply("✅ تم التحقق! دلوقتي يمكنك استخدام رابط الجروب: " + GROUP_INVITE_LINK);
        ctx.scene.enter('MAIN_MENU');
        return [2 /*return*/];
    });
}); });
addPhoneScene.enter(function (ctx) {
    ctx.reply("✍️ من فضلك اكتب الرقم الجديد:");
});
addPhoneScene.on("text", function (ctx) {
    var newPhone = ctx.message.text.replace(/\s+/g, "");
    // تحقق إن الرقم مش موجود قبل كده
    if (allowedUsers.some(function (u) { return u.phone.endsWith(newPhone.slice(-10)); })) {
        ctx.reply("❌ الرقم موجود بالفعل في القائمة.");
        return ctx.scene.enter('MAIN_MENU');
    }
    allowedUsers.push({ phone: newPhone });
    fs.writeFileSync("allowed.json", JSON.stringify(allowedUsers, null, 2));
    ctx.reply("✅ تم إضافة الرقم بنجاح!");
    ctx.scene.enter('MAIN_MENU');
});
function isUserAllowed(userId) {
    var index = allowedUsers.findIndex(function (u) { return u.telegramId === userId; });
    return index !== -1 ? allowedUsers[index] : null;
}
// Bot middleware and handlers
bot.use((0, telegraf_1.session)());
bot.use(stage.middleware());
bot.start(function (ctx) {
    ctx.scene.enter('MAIN_MENU');
});
bot.on("chat_join_request", function (ctx) { return __awaiter(void 0, void 0, void 0, function () {
    var userId, alloweduser;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                userId = ctx.chatJoinRequest.from.id;
                alloweduser = isUserAllowed(userId);
                if (!alloweduser) return [3 /*break*/, 3];
                return [4 /*yield*/, ctx.telegram.approveChatJoinRequest(GROUP_CHAT_ID, userId)];
            case 1:
                _a.sent();
                return [4 /*yield*/, ctx.telegram.sendMessage(userId, "✅ أهلا! تم إضافتك للجروب.")];
            case 2:
                _a.sent();
                return [3 /*break*/, 6];
            case 3: return [4 /*yield*/, ctx.declineChatJoinRequest(userId)];
            case 4:
                _a.sent();
                return [4 /*yield*/, ctx.telegram.sendMessage(userId, "❌ معذرة، مش مسموح لك الدخول. تحقق من رقمك أولًا.")];
            case 5:
                _a.sent();
                _a.label = 6;
            case 6: return [2 /*return*/];
        }
    });
}); });
bot.launch();
process.once('SIGINT', function () { return bot.stop('SIGINT'); });
process.once('SIGTERM', function () { return bot.stop('SIGTERM'); });
