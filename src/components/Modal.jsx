export default function Modal({ title, children, onClose }) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="btn btn-ghost" type="button" onClick={onClose}>Fechar</button>
        </div>
        {children}
      </div>
    </div>
  );
}
