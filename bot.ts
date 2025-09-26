import { Telegraf, Markup, Scenes, session } from 'telegraf';
import * as fs from 'fs';
import * as dotenv from 'dotenv';
dotenv.config();

interface User {
  name: string,
  nationalId: string,
  phoneNumber: string,
  program: string,
  username: string,
  password: string , 
  isViewed: boolean 
}

const studentsFile = fs.readFileSync("students.json", "utf-8");
const students: Array<User> = JSON.parse(studentsFile);

const allowedFile = fs.readFileSync("allowed.json", "utf-8");
const allowedUsers: Array<{ phone: string; telegramId?: number }> = JSON.parse(allowedFile);

const GROUP_INVITE_LINK = process.env.GROUP_INVITE_LINK;
const GROUP_CHAT_ID = process.env.GROUP_CHAT_ID ; 
const ADMINS = [815802770, 8101415734];

// console.log(typeof(GROUP_CHAT_ID))
// console.log(typeof(GROUP_INVITE_LINK))


// Scene definitions
const mainMenuScene = new Scenes.BaseScene<Scenes.SceneContext>('MAIN_MENU');
const nationalIdScene = new Scenes.BaseScene<Scenes.SceneContext>('NATIONAL_ID');
const phoneVerificationScene = new Scenes.BaseScene<Scenes.SceneContext>('PHONE_VERIFICATION');
const addPhoneScene = new Scenes.BaseScene<Scenes.SceneContext>('ADD_PHONE');

// Create scene manager
const stage = new Scenes.Stage<Scenes.SceneContext>([
  mainMenuScene,
  nationalIdScene, 
  phoneVerificationScene,
  addPhoneScene
]);

const bot = new Telegraf<Scenes.SceneContext>(''+process.env.BOT_TOKEN);

// Main Menu Scene
mainMenuScene.enter((ctx) => {
  ctx.reply(
    "👋 اهلا بيك! من فضلك اختار انت عايز تعمل ايه:",
    Markup.keyboard([
      ["ايميل و باسورد منصة ابن الهيثم", "دخول جروب الفرقه الاولى 2025"]
    ]).resize().oneTime()
  );
});

mainMenuScene.hears("ايميل و باسورد منصة ابن الهيثم", (ctx) => {
  ctx.scene.enter('NATIONAL_ID');
});

mainMenuScene.hears("دخول جروب الفرقه الاولى 2025", (ctx) => {
  ctx.scene.enter('PHONE_VERIFICATION');
});

mainMenuScene.hears("add", (ctx) => {
  const userId = ctx.from.id;
  
  if (!ADMINS.includes(userId)) {
    return ctx.reply("❌ أنت مش مسموح لك تضيف أرقام.");
  }

  ctx.scene.enter('ADD_PHONE');
});

// National ID Scene
nationalIdScene.enter((ctx) => {
  ctx.reply("✍️ من فضلك اكتب رقمك القومي:");
});

nationalIdScene.on('text', (ctx) => {
  const text = ctx.message.text;
  const index = students.findIndex(s => s.nationalId === text);

  if (index !== -1) {
    if (!students[index].isViewed) {
      ctx.reply(
        `الاسم: ${students[index].name}\n` +
        `البرنامج: ${students[index].program}\n` +
        `اسم المستخدم: ${students[index].username}\n` +
        `كلمة المرور: ${students[index].password}`
      );
      students[index].isViewed = true;
      fs.writeFileSync("students.json", JSON.stringify(students, null, 2));
    } else {
      ctx.reply("❌ انت استلمت بياناتك قبل كده.");
    }
  } else {
    ctx.reply("❌ الرقم القومي غلط أو مش موجود على السيستم.");
  }

  ctx.scene.enter('MAIN_MENU');
});

phoneVerificationScene.enter((ctx) => {
  ctx.reply(
    "يرجى مشاركة رقم التيليفون الخاص بك:",
    Markup.keyboard([
      Markup.button.contactRequest("مشاركة رقم التيليفون")
    ]).resize().oneTime()
  );
});

phoneVerificationScene.on("contact", async (ctx) => {
  const phone = ctx.message.contact.phone_number.replace(/\s+/g, "");
  const userId = ctx.from.id;

  const index = allowedUsers.findIndex(u => phone.endsWith(u.phone.slice(-10)));
  if (index === -1) {
    ctx.reply("❌ رقم التليفون مش موجود في القائمة المسموحة.");
    return ctx.scene.enter('MAIN_MENU');
  }

  const allowedUser = allowedUsers[index];

  // الرقم مربوط بحساب تليجرام آخر
  if (allowedUser.telegramId && allowedUser.telegramId !== userId) {
    ctx.reply("❌ رقم التليفون مربوط بحساب تليجرام تاني.");
    return ctx.scene.enter('MAIN_MENU');
  }

  // الحساب الحالي مربوط برقم تليفون آخر
  const existingUserIndex = allowedUsers.findIndex(u => u.telegramId === userId);
  if (existingUserIndex !== -1 && existingUserIndex !== index) {
    ctx.reply("❌ حساب التليجرام بتاعك مربوط برقم تليفون تاني.");
    return ctx.scene.enter('MAIN_MENU');
  }

  // ربط الرقم بالحساب الحالي
  allowedUsers[index].telegramId = userId;
  fs.writeFileSync("allowed.json", JSON.stringify(allowedUsers, null, 2));

  ctx.reply("✅ تم التحقق! دلوقتي يمكنك استخدام رابط الجروب: " + GROUP_INVITE_LINK);
  ctx.scene.enter('MAIN_MENU');
});

addPhoneScene.enter((ctx) => {
  ctx.reply("✍️ من فضلك اكتب الرقم الجديد:");
});

addPhoneScene.on("text", (ctx) => {
  const newPhone = ctx.message.text.replace(/\s+/g, "");
  
  // تحقق إن الرقم مش موجود قبل كده
  if (allowedUsers.some(u => u.phone.endsWith(newPhone.slice(-10)))) {
    ctx.reply("❌ الرقم موجود بالفعل في القائمة.");
    return ctx.scene.enter('MAIN_MENU');
  }

  allowedUsers.push({ phone: newPhone });
  fs.writeFileSync("allowed.json", JSON.stringify(allowedUsers, null, 2));
  
  ctx.reply("✅ تم إضافة الرقم بنجاح!");
  ctx.scene.enter('MAIN_MENU');
});

function isUserAllowed(userId: number) {
  const index = allowedUsers.findIndex(u => u.telegramId === userId);
  return index !== -1 ? allowedUsers[index] : null;
}

// Bot middleware and handlers
bot.use(session());
bot.use(stage.middleware());

bot.start((ctx) => {
  ctx.scene.enter('MAIN_MENU');
});

bot.on("chat_join_request", async (ctx) => {
  const userId = ctx.chatJoinRequest.from.id;
  const alloweduser = isUserAllowed(userId);

  if (alloweduser) {
    await ctx.telegram.approveChatJoinRequest(GROUP_CHAT_ID,userId);
    await ctx.telegram.sendMessage(userId, "✅ أهلا! تم إضافتك للجروب.");
  } else {
    await ctx.declineChatJoinRequest(userId);
    await ctx.telegram.sendMessage(userId, "❌ معذرة، مش مسموح لك الدخول. تحقق من رقمك أولًا.");
  }
});

bot.launch();
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
