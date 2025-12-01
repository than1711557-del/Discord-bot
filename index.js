const { Client, GatewayIntentBits } = require('discord.js');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

// -------- SETTINGS -------- //
const SPAM_LIMIT = 5;       
const TIME_WINDOW = 4000;   
const LINK_LIMIT = 2;       
const LINK_WINDOW = 10000;  
// -------------------------- //

const userMessages = new Map();
const userLinks = new Map();
const linkRegex = /(https?:\/\/[^\s]+)/gi;

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;

    const userId = message.author.id;
    const now = Date.now();

    // Anti-Spam
    if (!userMessages.has(userId)) userMessages.set(userId, []);
    const messages = userMessages.get(userId);
    messages.push(now);
    while (messages.length > 0 && now - messages[0] > TIME_WINDOW) messages.shift();

    if (messages.length > SPAM_LIMIT) {
        try {
            await message.member.ban({ reason: "Spam messages" });
            message.channel.send(`🚫 ผู้ใช้ ${message.author.tag} ถูกแบนเพราะสแปมข้อความ`);
        } catch (err) { console.error(err); }
        return;
    }

    // Anti-Link
    const containsLink = linkRegex.test(message.content);
    if (containsLink) {
        if (!userLinks.has(userId)) userLinks.set(userId, []);
        const links = userLinks.get(userId);
        links.push(now);
        while (links.length > 0 && now - links[0] > LINK_WINDOW) links.shift();

        if (links.length > LINK_LIMIT) {
            try {
                await message.delete().catch(() => {});
                await message.member.ban({ reason: "Spam links" });
                message.channel.send(`🚫 ผู้ใช้ ${message.author.tag} ถูกแบนเพราะส่งลิงก์สแปม`);
            } catch (err) { console.error(err); }
            return;
        }
    }
});

client.once('ready', () => {
    console.log(`บอทออนไลน์แล้ว → ${client.user.tag}`);
});

client.login(process.env.TOKEN);