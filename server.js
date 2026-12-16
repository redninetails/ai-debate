
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 3000;

// 기본 설정
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// 서버 작동 확인
app.get("/api/status", (req, res) => {
    res.json({
        success: true,
        message: "AI와 토론하기 서버가 정상 작동 중입니다!"
    });
});

// Qwen3-4B AI 대화 API
app.post("/api/chat", async (req, res) => {
    try {
        const { messages } = req.body;

        // 입력 검사
        if (!Array.isArray(messages) || messages.length === 0) {
            return res.status(400).json({
                success: false,
                message: "대화 내용이 없습니다."
            });
        }

        // 대화 기록 확인
        console.log("Qwen에 전달되는 대화 기록:");
        console.log(JSON.stringify(messages, null, 2));

        // Qwen 서버에 요청
        let response;

        try {
            response = await fetch(
                "http://127.0.0.1:8080/v1/chat/completions",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        model: "Qwen3-4B",
                        messages: messages,
                        temperature: 0.4,
                        max_tokens: 2048,
                        stream: false,
                        chat_template_kwargs: {
                            enable_thinking: false
                        }
                    })
                }
            );

        } catch (error) {
            console.error("Qwen 서버 연결 실패:", error);

            return res.status(503).json({
                success: false,
                message: "AI 서버에 연결할 수 없습니다. AI 서버가 실행 중인지 확인해 주세요."
            });
        }

        // 서버 응답 검사
        if (!response.ok) {
            const errorText = await response.text();

            console.error("AI 서버 오류:", errorText);

            return res.status(502).json({
                success: false,
                message: "AI 서버에서 오류가 발생했습니다. 잠시 후 다시 시도해 주세요."
            });
        }

        // AI 응답 처리
        const data = await response.json();

        console.log(
            "Qwen 실제 응답:",
            JSON.stringify(data, null, 2)
        );

        const reply = data.choices?.[0]?.message?.content;

        // AI 응답 내용 검사
        if (!reply || !reply.trim()) {
            throw new Error("AI 응답 내용이 비어 있습니다.");
        }

        // 정상 응답 전달
        res.json({
            success: true,
            reply: reply
        });

    } catch (error) {
        console.error("대화 처리 오류:", error);

        res.status(500).json({
            success: false,
            message: "AI와 대화하는 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요."
        });
    }
});

// 서버 실행
app.listen(PORT, () => {
    console.log(`서버 실행 중: http://localhost:${PORT}`);
});
