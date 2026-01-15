// ============================================
// Global State & DOM Elements
// - 내비게이션, 햄버거 버튼, Contact 폼 요소를 찾습니다.
// ============================================

// 모바일 내비게이션 관련 요소
const nav = document.querySelector(".nav");
const navToggleBtn = document.querySelector(".nav-toggle");
const navLinks = document.querySelectorAll(".nav__list a");

// Contact 폼 관련 요소
const contactForm = document.getElementById("contact-form");
const formMessage = document.getElementById("form-message");

// 푸터 연도 표시 요소
const yearSpan = document.getElementById("year");

// ============================================
// Helper Functions
// - 재사용 가능한 작은 함수 모음
// ============================================

/**
 * 현재 연도를 푸터에 표시하는 함수
 * - 페이지가 로드될 때 한 번만 실행되면 됩니다.
 */
function setCurrentYear() {
  if (!yearSpan) return;
  const now = new Date();
  yearSpan.textContent = now.getFullYear();
}

/**
 * 모바일 내비게이션을 열거나 닫는 함수
 * - nav, navToggleBtn에 클래스를 토글합니다.
 */
function toggleMobileNav() {
  if (!nav || !navToggleBtn) return;

  const isOpen = nav.classList.toggle("is-open");
  navToggleBtn.classList.toggle("is-open", isOpen);

  // 접근성을 위한 aria-expanded 속성 업데이트
  navToggleBtn.setAttribute("aria-expanded", String(isOpen));
}

/**
 * 간단한 이메일 형식 체크 함수
 * - 실제 서비스에서는 더 정교한 유효성 검사 로직을 사용하는 것이 좋습니다.
 * @param {string} email - 사용자가 입력한 이메일 문자열
 * @returns {boolean} 유효한 이메일 형식인지 여부
 */
function isValidEmail(email) {
  // 매우 기본적인 이메일 형식 체크 (공백 제외, @와 .이 포함되어 있는지)
  const trimmed = email.trim();
  return trimmed.includes("@") && trimmed.includes(".");
}

/**
 * 특정 필드에 에러 메시지를 표시하는 함수
 * - 에러 메시지 p[data-error-for="name"] 구조를 사용합니다.
 * @param {HTMLInputElement|HTMLTextAreaElement} field - 검증 대상 필드
 * @param {string} message - 화면에 보여줄 에러 메시지
 */
function setFieldError(field, message) {
  const fieldWrapper = field.closest(".form-field");
  if (!fieldWrapper) return;

  const errorElement = fieldWrapper.querySelector(
    `.form-field__error[data-error-for="${field.id}"]`
  );

  // 에러 문구 업데이트
  if (errorElement) {
    errorElement.textContent = message;
  }

  // 에러 상태 클래스를 추가하여 스타일 변경
  fieldWrapper.classList.add("form-field--invalid");
}

/**
 * 특정 필드의 에러를 초기화하는 함수
 * - 입력을 다시 시도할 때 기존 에러 강조를 제거합니다.
 * @param {HTMLInputElement|HTMLTextAreaElement} field - 초기화할 필드
 */
function clearFieldError(field) {
  const fieldWrapper = field.closest(".form-field");
  if (!fieldWrapper) return;

  const errorElement = fieldWrapper.querySelector(
    `.form-field__error[data-error-for="${field.id}"]`
  );

  if (errorElement) {
    errorElement.textContent = "";
  }

  fieldWrapper.classList.remove("form-field--invalid");
}

/**
 * 전체 폼 상태 메시지를 설정하는 함수
 * - 성공/에러에 따라 다른 색상 클래스를 부여합니다.
 * @param {"success" | "error"} type - 메시지 타입
 * @param {string} message - 메시지 내용
 */
function setFormMessage(type, message) {
  if (!formMessage) return;

  // 클래스 초기화
  formMessage.classList.remove("form-message--success", "form-message--error");

  if (type === "success") {
    formMessage.classList.add("form-message--success");
  } else if (type === "error") {
    formMessage.classList.add("form-message--error");
  }

  formMessage.textContent = message;
}

// ============================================
// Event Handlers
// - 실제 이벤트 동작 로직
// ============================================

/**
 * 내비게이션 링크 클릭 시:
 * - 모바일 상태일 경우 메뉴를 닫고 부드럽게 스크롤 이동합니다.
 * @param {MouseEvent} event
 */
function handleNavLinkClick(event) {
  const link = event.currentTarget;

  if (!(link instanceof HTMLAnchorElement)) return;

  const href = link.getAttribute("href");
  if (!href || !href.startsWith("#")) return;

  const targetId = href.slice(1);
  const target = document.getElementById(targetId);
  if (!target) return;

  // a 태그의 기본 이동 동작 방지 후, 스무스 스크롤
  event.preventDefault();
  target.scrollIntoView({ behavior: "smooth" });

  // 모바일에서 클릭 시 메뉴 닫기
  if (window.innerWidth <= 768 && nav && navToggleBtn) {
    nav.classList.remove("is-open");
    navToggleBtn.classList.remove("is-open");
    navToggleBtn.setAttribute("aria-expanded", "false");
  }
}

/**
 * Contact 폼 제출 이벤트 처리 함수
 * - 기본 제출 동작을 막고, 자바스크립트로 유효성 검사만 수행합니다.
 * @param {SubmitEvent} event
 */
function handleContactSubmit(event) {
  if (!contactForm) return;
  event.preventDefault(); // 실제 서버 전송 막기

  // 모든 필드의 에러 상태 초기화
  const nameInput = contactForm.querySelector("#name");
  const emailInput = contactForm.querySelector("#email");
  const messageInput = contactForm.querySelector("#message");

  if (!(nameInput instanceof HTMLInputElement)) return;
  if (!(emailInput instanceof HTMLInputElement)) return;
  if (!(messageInput instanceof HTMLTextAreaElement)) return;

  clearFieldError(nameInput);
  clearFieldError(emailInput);
  clearFieldError(messageInput);
  setFormMessage("error", ""); // 폼 메시지도 초기화

  let isValid = true;

  // 이름 필드 검증
  if (!nameInput.value.trim()) {
    setFieldError(nameInput, "이름을 입력해주세요.");
    isValid = false;
  }

  // 이메일 필드 검증
  if (!emailInput.value.trim()) {
    setFieldError(emailInput, "이메일을 입력해주세요.");
    isValid = false;
  } else if (!isValidEmail(emailInput.value)) {
    setFieldError(emailInput, "올바른 이메일 형식을 입력해주세요.");
    isValid = false;
  }

  // 메시지 필드 검증
  if (!messageInput.value.trim()) {
    setFieldError(messageInput, "메시지를 입력해주세요.");
    isValid = false;
  }

  // 하나라도 잘못된 경우, 공통 에러 메시지 표시
  if (!isValid) {
    setFormMessage("error", "입력하신 내용을 다시 한 번 확인해주세요.");
    return;
  }

  // 여기까지 왔다면 모든 필드가 유효한 상태
  // 실제로는 서버에 데이터를 전송하는 로직이 필요합니다.
  // (예: fetch('/api/contact', { method: 'POST', body: ... }))

  // 데모를 위해 간단히 성공 메시지만 표시하고 폼을 초기화합니다.
  contactForm.reset();
  setFormMessage("success", "메시지가 성공적으로 전송된 것처럼 처리되었습니다 :)");
}

/**
 * 인풋 필드의 내용이 변경될 때 에러를 즉시 제거해주는 핸들러
 * @param {Event} event
 */
function handleFieldInput(event) {
  const target = event.target;
  if (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement
  ) {
    clearFieldError(target);
  }
}

// ============================================
// 초기화: 이벤트 리스너 등록
// ============================================

/**
 * 페이지 로드 시 한 번 실행되는 초기화 함수
 * - 이벤트 리스너 등록
 * - 현재 연도 설정
 */
function init() {
  // 현재 연도 푸터에 표시
  setCurrentYear();

  // 모바일 내비게이션 토글 버튼 클릭 이벤트
  if (navToggleBtn) {
    navToggleBtn.addEventListener("click", toggleMobileNav);
  }

  // 내비게이션 링크 클릭 시 부드러운 스크롤 및 모바일 메뉴 닫기
  navLinks.forEach((link) => {
    link.addEventListener("click", handleNavLinkClick);
  });

  // Contact 폼 제출 이벤트
  if (contactForm) {
    contactForm.addEventListener("submit", handleContactSubmit);

    // 폼 안의 모든 인풋/텍스트에어리어에 input 이벤트를 걸어 에러를 실시간으로 없앰
    const fields = contactForm.querySelectorAll("input, textarea");
    fields.forEach((field) => {
      field.addEventListener("input", handleFieldInput);
    });
  }
}

// DOM이 모두 준비되었을 때 init 실행
document.addEventListener("DOMContentLoaded", init);

