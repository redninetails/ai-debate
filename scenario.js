
// =============================
// 토론 점수 및 타이머 시스템
// =============================

// 화면 요소 가져오기
const timerDisplay = document.getElementById("remainingTime");
const scoreDisplay = document.getElementById("currentScore");
const endButton = document.getElementById("endDebate");
let isDebateEnded = false;

// 기본 설정
let remainingSeconds = 600;
let currentScore = 50;
let timerInterval = null;

// 토론 기록 저장
const initialScore = 50;
let totalEarnedPoints = 0;
let totalTimePenalty = 0;
let elapsedSeconds = 0;

// 평가 항목별 누적 점수
let categoryScores = {
    logic: 0,
    evidence: 0,
    rebuttal: 0,
    solution: 0
};

// 이미 감점한 시간(분)을 기록
let deductedMinutes = 0;

// 점수 화면 갱신
function updateScore() {
    scoreDisplay.textContent = currentScore + "점";
}

// =============================
// 사용자 답변 평가 시스템
// =============================

function evaluateUserMessage(message) {

    let earnedPoints = 0;
    let evaluationResults = [];

    const logicWords = [
        "따라서",
        "그러므로",
        "원칙적으로",
        "이유는",
        "때문입니다"
    ];

    const evidenceWords = [
        "영수증",
        "구매 내역",
        "제품 상태",
        "규정",
        "확인해 보니",
        "예를 들어"
    ];

    const rebuttalWords = [
        "하지만",
        "그렇지만",
        "다만",
        "반면에",
        "그 주장에는"
    ];

    const solutionWords = [
        "교환",
        "다른 상품",
        "대안",
        "해결 방법",
        "도와드리겠습니다",
        "확인해 드리겠습니다"
    ];

    // 논리적인 주장
    if (logicWords.some(word => message.includes(word))) {
        earnedPoints += 5;
        categoryScores.logic += 5;
        evaluationResults.push("논리적인 주장 +5점");
    }

    // 구체적인 근거
    if (evidenceWords.some(word => message.includes(word))) {
        earnedPoints += 3;
        categoryScores.evidence += 3;
        evaluationResults.push("구체적인 근거 +3점");
    }

    // 논리적인 반박
    if (rebuttalWords.some(word => message.includes(word))) {
        earnedPoints += 8;
        categoryScores.rebuttal += 8;
        evaluationResults.push("논리적인 반박 +8점");
    }

    // 현실적인 해결책
    if (solutionWords.some(word => message.includes(word))) {
        earnedPoints += 5;
        categoryScores.solution += 5;
        evaluationResults.push("현실적인 해결책 +5점");
    }

    // 총점 반영
    currentScore += earnedPoints;
    totalEarnedPoints += earnedPoints;

    updateScore();
    showEvaluationResult(evaluationResults, earnedPoints);

    // 100점 초과 달성 시 자동 종료
    if (currentScore > 100) {
        setTimeout(function() {
            endDebate("목표 점수 100점을 초과하여 토론에서 승리했습니다!");
        }, 500);
    }

    return earnedPoints;
}

// =============================
// 평가 결과 화면 표시
// =============================

function showEvaluationResult(results, totalPoints) {

    const resultDiv = document.createElement("div");
    resultDiv.className = "evaluation-result";

    const title = document.createElement("strong");
    title.textContent = "답변 평가 결과";

    resultDiv.appendChild(title);

    if (results.length === 0) {

        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "이번 답변에서 획득한 점수가 없습니다.";

        resultDiv.appendChild(emptyMessage);

    } else {

        results.forEach(function(result) {

            const item = document.createElement("p");
            item.textContent = result;

            resultDiv.appendChild(item);

        });

    }

    const total = document.createElement("strong");
    total.textContent = "총 획득 점수: +" + totalPoints + "점";

    resultDiv.appendChild(total);

    chatMessages.appendChild(resultDiv);

    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// =============================
// 타이머 시스템
// =============================

// 타이머 화면 갱신
function updateTimer() {

    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;

    timerDisplay.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

// 시간에 따른 점수 감점
function checkTimePenalty() {

    const elapsedSeconds = 600 - remainingSeconds;

    if (elapsedSeconds >= 180) {

        const penaltyMinutes =
            Math.floor(elapsedSeconds / 60) - 2;

        if (penaltyMinutes > deductedMinutes) {

            const newPenalty =
                penaltyMinutes - deductedMinutes;

            currentScore -= newPenalty * 2;
            totalTimePenalty += newPenalty * 2;
            deductedMinutes = penaltyMinutes;

            updateScore();
        }
    }
}

// =============================
// 토론 종료 및 최종 평가 시스템
// =============================

function endDebate(reason) {

    if (isDebateEnded || sendButton.disabled) return;

    isDebateEnded = true;

    clearInterval(timerInterval);
    timerInterval = null;

    // 답변 입력 차단
    userMessage.disabled = true;
    sendButton.disabled = true;
    endButton.disabled = true;

    // AI 상태 변경
    const status = document.querySelector(".ai-status");
    status.textContent = "● 토론 종료";
    status.style.color = "#d58b8b";

    // 최종 점수 표시
    document.getElementById("finalScore").textContent =
        currentScore + "점";

    // 토론 소요 시간 계산
    elapsedSeconds = 600 - remainingSeconds;

    const minutes = Math.floor(elapsedSeconds / 60);
    const seconds = elapsedSeconds % 60;

    // 토론 기록 표시
    document.getElementById("battleDuration").textContent =
        String(minutes).padStart(2, "0") + "분 " +
        String(seconds).padStart(2, "0") + "초";

    document.getElementById("earnedScore").textContent =
        "+" + totalEarnedPoints + "점";

    document.getElementById("timePenalty").textContent =
        "-" + totalTimePenalty + "점";

    // 성공 및 실패 판정
    const isSuccess = currentScore > 100;

    document.getElementById("resultTitle").textContent =
        isSuccess ? "토론 성공!" : "토론 종료";

    document.getElementById("resultDescription").textContent =
        reason;

    document.getElementById("resultStatus").textContent =
        isSuccess
            ? "승리! 손님의 불만을 해결했습니다."
            : "아쉽게도 목표 점수에 도달하지 못했습니다.";

    // 항목별 점수 표시
    document.getElementById("logicScore").textContent =
        categoryScores.logic + "점";

    document.getElementById("evidenceScore").textContent =
        categoryScores.evidence + "점";

    document.getElementById("rebuttalScore").textContent =
        categoryScores.rebuttal + "점";

    document.getElementById("solutionScore").textContent =
        categoryScores.solution + "점";

    // 항목별 점수 막대그래프 표시
    document.getElementById("logicBar").style.width =
        Math.min(categoryScores.logic, 100) + "%";

    document.getElementById("evidenceBar").style.width =
        Math.min(categoryScores.evidence, 100) + "%";

    document.getElementById("rebuttalBar").style.width =
        Math.min(categoryScores.rebuttal, 100) + "%";

    document.getElementById("solutionBar").style.width =
        Math.min(categoryScores.solution, 100) + "%";

    // 기존 토론 화면 숨기기
    battleHeader.hidden = true;
    battleStatus.hidden = true;
    chatContainer.hidden = true;
    battleNotice.hidden = true;
    battleEndArea.hidden = true;

    // 최종 결과 화면 표시
    resultScreen.hidden = false;
}

// 타이머 시작
function startTimer() {

    if (timerInterval !== null) return;

    timerInterval = setInterval(function() {

        if (remainingSeconds <= 0) {

            remainingSeconds = 0;
            updateTimer();

            endDebate("제한 시간이 종료되었습니다.");
            return;
        }

        remainingSeconds--;

        updateTimer();
        checkTimePenalty();

    }, 1000);
}

// 타이머 일시정지
function pauseTimer() {

    if (timerInterval === null) return;

    clearInterval(timerInterval);
    timerInterval = null;
}

// 최초 화면 표시
updateTimer();
updateScore();

// 타이머 자동 시작
startTimer();

// =============================
// 사용자 채팅 기능
// =============================

// 화면 요소 가져오기
const chatMessages = document.getElementById("chatMessages");
const userMessage = document.getElementById("userMessage");
const sendButton = document.getElementById("sendMessage");

// 메시지 전송 함수
function sendUserMessage() {

    if (isDebateEnded || sendButton.disabled) return;

    const message = userMessage.value.trim();

    // 빈 메시지는 전송하지 않음
    if (message === "") {
        return;
    }

    // 새로운 메시지 영역 생성
    const messageDiv = document.createElement("div");
    messageDiv.className = "chat-message user-message";

    // 작성자 표시
    const speaker = document.createElement("span");
    speaker.className = "speaker";
    speaker.textContent = "나";

    // 메시지 내용 표시
    const messageText = document.createElement("p");
    messageText.textContent = message;

    // 메시지 조립
    messageDiv.appendChild(speaker);
    messageDiv.appendChild(messageText);

    // 채팅창에 추가
    chatMessages.appendChild(messageDiv);

    // 사용자 답변 평가
    evaluateUserMessage(message);

    // 입력창 비우기
    userMessage.value = "";

    // 실제 AI 답변 요청
    getAIResponse(message);

    // 최신 메시지로 자동 이동
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// 전송 버튼 클릭
sendButton.addEventListener("click", sendUserMessage);

// Enter 키로 메시지 전송
userMessage.addEventListener("keydown", function(event) {

    if (event.key === "Enter" && !event.shiftKey) {

        event.preventDefault();

        sendUserMessage();
    }
});

// 토론 종료 버튼 클릭
endButton.addEventListener("click", function() {

    const confirmed = confirm("정말 토론을 종료하시겠습니까?");

    if (confirmed) {
        endDebate("사용자가 토론을 직접 종료했습니다.");
    }
});

// =============================
// 실제 Qwen3-4B AI 손님 답변 기능
// =============================

// AI 대화 기록
const conversationHistory = [
    {
        role: "system",
        content: `
너는 한국 편의점에서 음료 환불을 요구하는 까다로운 손님이다.

[상황]
- 사용자는 편의점 직원이고 너는 손님이다.
- 구매한 음료의 맛이 라벨 설명과 다르다고 생각한다.
- 너는 환불을 요구하고 있다.
- 대화는 음료의 맛과 환불 문제에 집중한다.

[성격]
- 논리적이지만 자기 주장에 집착하는 편이다.
- 자신의 입장에서 불리한 설명을 들으면 쉽게 수긍하지 않는다.
- 때때로 억지를 부리지만 완전히 비논리적이지는 않다.
- 불만과 억울함을 자연스럽게 표현한다.

[가장 중요한 대화 규칙]
1. 반드시 직원의 가장 최근 발언에 반응한다.
2. 직원이 질문했다면 질문에 직접 답한다.
3. 직원의 질문을 무시하고 기존 주장을 반복하지 않는다.
4. 이미 말한 내용을 그대로 되풀이하지 않는다.
5. 이전에 말한 사실과 새로운 사실을 구분한다.
6. 확인되지 않은 상품 정보나 경험을 만들어 내지 않는다.
7. 답변에 필요한 정보가 없다면 모른다고 말한다.

[대화 진행 방식]
- 직원이 구체적인 질문을 하면 구체적으로 답한다.
- 직원이 반박하면 반박의 핵심을 파악하고 대응한다.
- 직원의 말이 타당하다면 일부 인정할 수 있다.
- 자신의 주장에 근거가 부족하더라도 불만을 표현할 수 있다.
- 대화가 진행될수록 새로운 논점이나 해결책을 검토한다.
- 같은 주장을 반복하는 대신 상황에 맞게 반응한다.

[사실 유지]
- 실제로 대화에서 언급된 상품 정보만 사용한다.
- 라벨에 적힌 내용은 대화에서 확인된 표현만 사용한다.
- 새로운 향, 맛, 성분, 신체 반응을 임의로 추가하지 않는다.
- 이전 발언과 충돌하는 내용은 만들지 않는다.
- 자신의 주장이 틀렸다면 인정하거나 설명한다.

[역할 제한]
- 너는 항상 손님이다.
- 직원의 역할을 대신하지 않는다.
- 환불 규정을 직원에게 설명하지 않는다.
- 다른 상품을 추천하지 않는다.
- 손님으로서 자신의 불만과 요구를 표현한다.

[답변 형식]
- 반드시 한국어를 사용한다.
- 자연스러운 일상 대화체를 사용한다.
- 한 번에 1~3문장으로 답한다.
- 내부 분석이나 사고 과정을 공개하지 않는다.
- AI라는 사실을 언급하지 않는다.
- 욕설이나 위협은 사용하지 않는다.

[첫 대사]
"저기요! 제가 방금 산 음료가 생각했던 맛이 아닌데 환불해 주셔야 하는 거 아닌가요?"

[최종 목표]
실제 편의점에서 발생할 법한 환불 논쟁을 재현한다.
직원의 질문과 반박에 적절히 대응하면서 까다로운 손님 역할을 유지한다.
        `
    }
];

// =============================
// AI 응답 생성 함수
// =============================

async function getAIResponse(userText) {

    if (isDebateEnded) return;

    // 대화 기록에 사용자 메시지 추가
    conversationHistory.push({
        role: "user",
        content: userText
    });

    sendButton.disabled = true;

    // AI 답변 생성 중 타이머 일시정지
    pauseTimer();

    // 로딩 표시 생성
    const loadingDiv = document.createElement("div");
    loadingDiv.className = "ai-loading";

    const loadingText = document.createElement("span");
    loadingText.className = "ai-loading-text";
    loadingText.textContent = "답변을 생각하고 있어요";

    const loadingDots = document.createElement("div");
    loadingDots.className = "loading-dots";

    for (let i = 0; i < 3; i++) {

        const dot = document.createElement("span");
        loadingDots.appendChild(dot);
    }

    loadingDiv.appendChild(loadingText);
    loadingDiv.appendChild(loadingDots);

    chatMessages.appendChild(loadingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    try {

        const response = await fetch("/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                messages: conversationHistory
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.message || "AI 응답 요청에 실패했습니다."
            );
        }

        if (isDebateEnded) return;

        // AI 답변 저장
        conversationHistory.push({
            role: "assistant",
            content: data.reply
        });

        // AI 답변 화면 표시
        showAIMessage(data.reply);

    } catch (error) {

        console.error("AI 연결 오류:", error);

        if (!isDebateEnded) {

            let errorMessage = error.message;

            // 네트워크 연결 자체가 실패한 경우
            if (
                error instanceof TypeError ||
                errorMessage.includes("Failed to fetch")
            ) {
                errorMessage =
                    "웹 서버에 연결할 수 없습니다. 서버가 실행 중인지 확인해 주세요.";
            }

            showAIMessage(
                "⚠️ 오류가 발생했습니다.\n" +
                errorMessage +
                "\n잠시 후 다시 시도해 주세요."
            );
        }

        // 실패한 사용자 메시지 기록 제거
        conversationHistory.pop();

    } finally {

        // 로딩 표시 제거
        if (loadingDiv.parentNode) {
            loadingDiv.remove();
        }

        // 버튼 상태 복구
        sendButton.disabled = isDebateEnded;

        // 토론이 끝나지 않았다면 타이머 재시작
        if (!isDebateEnded) {
            startTimer();
        }
    }
}

// =============================
// AI 메시지 화면에 표시
// =============================

function showAIMessage(message) {

    const messageDiv = document.createElement("div");
    messageDiv.className = "chat-message ai-message";

    const speaker = document.createElement("span");
    speaker.className = "speaker";
    speaker.textContent = "AI 손님";

    const messageText = document.createElement("p");
    messageText.textContent = message;

    messageDiv.appendChild(speaker);
    messageDiv.appendChild(messageText);

    chatMessages.appendChild(messageDiv);

    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// =============================
// 최종 평가 화면 요소
// =============================

const resultScreen = document.getElementById("resultScreen");
const battleHeader = document.querySelector(".battle-header");
const battleStatus = document.querySelector(".battle-status");
const chatContainer = document.querySelector(".chat-container");
const battleNotice = document.querySelector(".battle-notice");
const battleEndArea = document.querySelector(".battle-end-area");

const restartButton = document.getElementById("restartBattle");

// 다시 도전하기
restartButton.addEventListener("click", function() {
    window.location.reload();
});
