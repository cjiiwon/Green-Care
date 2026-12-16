// 브라우저 카메라를 켜고 사진을 찍는 클래스
export class CameraPermissionError extends Error {
  constructor(message, cause) {
    super(message);
    this.name = 'CameraPermissionError';
    this.cause = cause;
  }
}

export class CameraController {
  constructor() {
    this.stream = null;
    this.videoEl = null;
    this.startId = 0; // start가 겹쳐 불려도 마지막 호출만 살리기 위한 번호
  }

  /**
   * 입력: 화면의 비디오 요소(videoEl)
   * 처리: 카메라 사용 요청 후 영상 연결. 거부하면 CameraPermissionError 발생
   */
  async start(videoEl) {
    this.stop();
    const myId = this.startId;

    if (!navigator.mediaDevices?.getUserMedia) {
      throw new CameraPermissionError('이 브라우저에서는 카메라를 사용할 수 없습니다.');
    }

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }, // 휴대폰이면 후면 카메라 우선
        audio: false,
      });
    } catch (e) {
      throw new CameraPermissionError('카메라를 사용할 수 없습니다.', e);
    }

    // 기다리는 사이에 stop()이나 새 start()가 불렸다면 이 스트림은 바로 끈다.
    if (myId !== this.startId) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }

    this.stream = stream;
    this.videoEl = videoEl;
    videoEl.srcObject = stream;
    videoEl.muted = true;
    videoEl.playsInline = true;
    try {
      await videoEl.play();
    } catch (e) {
      if (e.name !== 'AbortError') throw e;
    }
  }

  /** 출력: 현재 영상 한 장의 JPEG Blob. 사진만 찍고 카메라는 끄지 않는다. */
  async capture() {
    const video = this.videoEl;
    if (!this.isActive() || !video || !video.videoWidth) {
      throw new Error('카메라가 켜져 있지 않습니다.');
    }
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('사진을 만들지 못했습니다.'))),
        'image/jpeg',
        0.9
      );
    });
  }

  /** 처리: 카메라 스트림 끄기 (화면을 떠나거나 미리보기로 넘어갈 때 DiagnosisPage가 호출) */
  stop() {
    this.startId += 1;
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    if (this.videoEl) {
      this.videoEl.srcObject = null;
      this.videoEl = null;
    }
  }

  /** 출력: true / false (카메라가 켜져 있는지) */
  isActive() {
    return this.stream !== null && this.stream.getTracks().some((t) => t.readyState === 'live');
  }
}