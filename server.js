const express = require('express');
const cors = require('cors');

// تصحيح استدعاء fetch للنسخ الحديثة من Node.js
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

const app = express();

// إعدادات Middleware
app.use(express.json());
app.use(cors());

// استدعاء متغيرات البيئة (ENV)
const TELEGRAM_TOKEN = process.env.TELEGRAM_TOKEN;
const CHAT_ID = process.env.CHAT_ID;

// المسار الرئيسي لاستقبال البيانات
app.post('/lead', async (req, res) => {
    const { name, contact, details } = req.body;

    // التحقق من البيانات المرسلة
    if (!name || !contact) {
        return res.status(400).json({ error: "Invalid data: Name and contact are required" });
    }

    const message = `⚠️ NEW LEAD RECEIVED\n\n👤 Name: ${name}\n📞 Contact: ${contact}\n📝 Details: ${details}`;

    try {
        // إرسال البيانات إلى بوت تليجرام
        const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: CHAT_ID,
                text: message
            })
        });

        const data = await response.json();

        if (data.ok) {
            console.log("✅ Message sent to Telegram successfully!");
            return res.json({ success: true });
        } else {
            console.error("❌ Telegram API Error:", data);
            return res.status(500).json({ error: "Telegram API failed" });
        }

    } catch (err) {
        console.error("❌ Server Fetch Error:", err);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});

// تشغيل السيرفر على منفذ 3000
app.listen(3000, () => {
    console.log("------------------------------------");
    console.log("🚀 Server is running on port 3000");
    console.log("📡 Ready to receive leads...");
    console.log("------------------------------------");
});