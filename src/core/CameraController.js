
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
    this.startId = 0;
  }

  async start(videoEl) {
    this.stop();
    const myId = this.startId;

    if (!navigator.mediaDevices?.getUserMedia) {
      throw new CameraPermissionError(
        '이 브라우저에서는 카메라를 사용할 수 없습니다.'
      );
    }

    let stream;

    try {
      // 노트북에서는 내장 웹캠, 휴대폰에서는 후면 카메라를 우선 선택
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment'},
        audio: false,
      });

      if (myId !== this.startId) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      this.stream = stream;
      this.videoEl = videoEl;

      videoEl.srcObject = stream;
      videoEl.muted = true;
      videoEl.playsInline = true;
      videoEl.autoplay = true;

      // 영상 재생 시작
      await videoEl.play();

      // 실제 영상 데이터가 도착할 때까지 기다림
      if (videoEl.readyState < 2) {
        await new Promise((resolve, reject) => {
          const onLoaded = () => {
            cleanup();
            resolve();
          };

          const onError = () => {
            cleanup();
            reject(new Error('카메라 영상 데이터를 가져오지 못했습니다.'));
          };

          const cleanup = () => {
            videoEl.removeEventListener('loadeddata', onLoaded);
            videoEl.removeEventListener('error', onError);
          };

          videoEl.addEventListener('loadeddata', onLoaded);
          videoEl.addEventListener('error', onError);

          // 이미 영상이 도착한 경우
          if (videoEl.readyState >= 2) {
            cleanup();
            resolve();
          }
        });
      }

      // 중간에 카메라가 종료되었는지 확인
      if (myId !== this.startId) return;

      if (!videoEl.videoWidth || !videoEl.videoHeight) {
        throw new Error('카메라 영상 크기를 확인할 수 없습니다.');
      }

    } catch (e) {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }

      if (this.stream === stream) {
        this.stream = null;
        this.videoEl = null;
      }

      throw new CameraPermissionError(
        '카메라 영상 실행에 실패했습니다.',
        e
      );
    }
  }

  async capture() {
    const video = this.videoEl;

    if (
      !this.isActive() ||
      !video ||
      !video.videoWidth ||
      !video.videoHeight
    ) {
      throw new Error('카메라 영상이 준비되지 않았습니다.');
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext('2d');

    if (!context) {
      throw new Error('사진 촬영을 시작할 수 없습니다.');
    }

    context.drawImage(video, 0, 0);

    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) =>
          blob
            ? resolve(blob)
            : reject(new Error('사진을 만들지 못했습니다.')),
        'image/jpeg',
        0.9
      );
    });
  }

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

  isActive() {
    return (
      this.stream !== null &&
      this.stream.getTracks().some((t) => t.readyState === 'live')
    );
  }
}
