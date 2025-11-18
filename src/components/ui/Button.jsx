// ReactBits-style Button component
// This is a styled button component that follows modern UI patterns
// You can replace this with actual reactbits.dev Button component if available

const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'medium', 
  onClick, 
  disabled = false,
  type = 'button',
  ...props 
}) => {
  const baseStyles = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    fontWeight: '500',
    border: 'none',
    borderRadius: '6px',
    cursor: disabled ? 'not-allowed' : 'pointer',
    transition: 'all 0.2s',
    fontFamily: 'inherit',
  };

  const variants = {
    primary: {
      backgroundColor: '#2563eb',
      color: 'white',
      '&:hover': { backgroundColor: '#1d4ed8' },
    },
    secondary: {
      backgroundColor: '#f3f4f6',
      color: '#374151',
      '&:hover': { backgroundColor: '#e5e7eb' },
    },
    danger: {
      backgroundColor: '#dc2626',
      color: 'white',
      '&:hover': { backgroundColor: '#b91c1c' },
    },
  };

  const sizes = {
    small: { padding: '0.5rem 1rem', fontSize: '0.875rem' },
    medium: { padding: '0.75rem 1.5rem', fontSize: '1rem' },
    large: { padding: '1rem 2rem', fontSize: '1.125rem' },
  };

  const variantStyle = variants[variant] || variants.primary;
  const sizeStyle = sizes[size] || sizes.medium;

  const buttonStyle = {
    ...baseStyles,
    ...sizeStyle,
    backgroundColor: variantStyle.backgroundColor,
    color: variantStyle.color,
    opacity: disabled ? 0.6 : 1,
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={buttonStyle}
      onMouseEnter={(e) => {
        if (!disabled && variantStyle['&:hover']) {
          e.currentTarget.style.backgroundColor = variantStyle['&:hover'].backgroundColor;
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled) {
          e.currentTarget.style.backgroundColor = variantStyle.backgroundColor;
        }
      }}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;

