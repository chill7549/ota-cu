// Set these to the public URLs of private-response forms. Never put a personal email or an API key here.
// Use separate forms so requesting support never enrolls a visitor in email announcements.
const contact = Object.freeze({ feedbackForm: '', securityForm: '', updatesForm: '' });

function safeFormUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

class OtaContact extends HTMLElement {
  connectedCallback() {
    const heading = document.createElement('h2');
    heading.textContent = '오타큐에 의견 보내기';
    this.className = 'section';
    this.append(heading);
    const controls = [
      [contact.feedbackForm, '피드백 보내기', '불편한 점이나 빠진 부스를 알려주세요.'],
      [contact.securityForm, '보안 문제 비공개 제보', '비밀번호나 인증 키 등 민감한 값은 넣지 마세요.'],
      [contact.updatesForm, '업데이트 소식 이메일로 받기', '이메일을 남기고 수신에 동의하면 이후 오타큐 업데이트 소식을 받을 수 있어요.']
    ];
    let pending = false;
    for (const [value, title, help] of controls) {
      const row = document.createElement('div');
      row.className = 'contactRow';
      const url = safeFormUrl(value);
      const button = document.createElement(url ? 'a' : 'button');
      button.className = 'secondary';
      button.textContent = title;
      if (url) {
        button.href = url;
        button.target = '_blank';
        button.rel = 'noopener noreferrer';
      } else {
        button.type = 'button';
        button.disabled = true;
        pending = true;
      }
      const detail = document.createElement('small');
      detail.textContent = help;
      row.append(button, detail);
      this.append(row);
    }
    if (pending) {
      const status = document.createElement('p');
      status.className = 'minor';
      status.textContent = '비활성화된 항목은 준비 중이에요. 이 페이지에 이메일을 입력하거나 전송하지 않아요.';
      this.append(status);
    }
  }
}

customElements.define('ota-contact', OtaContact);
