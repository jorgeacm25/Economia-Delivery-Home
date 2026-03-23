export const Button = ({ 
  variant = 'primary', 
  size = 'md', 
  children, 
  type = 'button',
  disabled = false,
  onClick,
  className = '',
  ...props 
}) => {
  const baseStyles = 'font-extrabold rounded-lg transition-all duration-200 cursor-pointer border-2 disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'border-green-700 bg-white text-green-800 hover:bg-green-100',
    secondary: 'border-orange-700 bg-white text-orange-800 hover:bg-orange-100',
    danger: 'border-red-700 bg-white text-red-800 hover:bg-red-100',
    success: 'border-green-600 bg-green-600 text-white hover:bg-green-700 hover:border-green-700',
    warning: 'border-yellow-700 bg-white text-yellow-800 hover:bg-yellow-100',
    outline: 'border-orange-700 bg-white text-orange-800 hover:bg-orange-100',
  };

  const sizes = {
    sm: 'px-3 py-1 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
    full: 'w-full px-4 py-2 text-base',
  };

  const classes = `${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`;

  return (
    <button 
      type={type}
      className={classes}
      disabled={disabled}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
