export default function NoticeBanner({ notice, onClose }) {
  if (!notice) return null;
  
  return (
    <div className={`notice notice-${notice.type}`}>
      <div className="notice-body">
        <strong>{notice.title}: </strong>
        <span>{notice.message}</span>
      </div>
      <button type="button" className="btn" onClick={onClose}>Закрыть</button>
    </div>
  );
}