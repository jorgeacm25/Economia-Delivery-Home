export const Badge = ({ children, variant = 'primary' }) => {
  const variants = {
    primary: 'badge-primary',
    success: 'badge-success',
    warning: 'badge-warning',
    danger: 'badge-danger',
  };

  return (
    <span className={`${variants[variant]}`}>
      {children}
    </span>
  );
};

export default Badge;
