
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

    if (isDebateEnded) return;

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
        isSuccess ? "승리! 손님의 불만을 해결했습니다." : "아쉽게도 목표 점수에 도달하지 못했습니다.";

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

    timerInterval = setInterval(function () {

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
    if (isDebateEnded) return;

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

// AI 답변 생성
const aiResponse = getAIResponse(message);

// AI 답변 표시
setTimeout(function() {
    if (!isDebateEnded) {
        showAIMessage(aiResponse);
    }
}, 800);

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
// AI 손님 답변 기능 (임시 버전)
// =============================

// AI 대화 진행 단계
let conversationStep = 0;

// =============================
// AI 손님 대화 단계 시스템
// =============================

function getAIResponse(userText) {

    conversationStep++;

    const responses = [

        "아니, 그래도 제가 돈을 내고 산 건데 환불해 주셔야 하는 거 아닌가요?",

        "그럼 손님 입장에서는 어떻게 해야 한다는 거죠? 저는 납득하기 어렵네요.",

        "다른 편의점에서는 이런 경우에 환불해 주던데요? 여기는 왜 안 되는 거죠?",

        "그렇다면 환불이 어렵다는 이유를 구체적으로 설명해 주세요.",

        "음... 그러면 환불이 아니라 다른 해결 방법은 없는 건가요?"

    ];

    const index = Math.min(
        conversationStep - 1,
        responses.length - 1
    );

    return responses[index];
}

// AI 메시지 화면에 표시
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
// 직접 토론 종료
endButton.addEventListener("click", function() {

    const confirmed = confirm("정말 토론을 종료하시겠습니까?");

    if (confirmed) {
        endDebate("사용자가 토론을 직접 종료했습니다.");
    }

});
// 최종 평가 화면 요소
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
