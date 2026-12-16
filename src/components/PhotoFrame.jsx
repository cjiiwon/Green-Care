// 촬영한 사진을 어두운 판 위에 보여 주는 조각 (미리보기, 분석 중, 결과 화면에서 같이 사용)
import './PhotoFrame.css';

export default function PhotoFrame({ src, alt = '촬영한 식물 사진' }) {
  return (
    <div className="photo-frame">
      <img className="photo-frame__image" src={src} alt={alt} />
    </div>
  );
}
