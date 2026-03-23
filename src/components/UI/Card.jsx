export const Card = ({ children, className = '', title, subtitle }) => {
  return (
    <div className={`card alto-contraste-card ${className}`}>
      {(title || subtitle) && (
        <div className="mb-4 pb-4 border-b border-gray-200">
          {title && <h3 className="text-lg font-semibold text-gray-900">{title}</h3>}
          {subtitle && <p className="text-sm text-gray-600 mt-1">{subtitle}</p>}
        </div>
      )}
      {children}
    </div>
  );
};

export default Card;
