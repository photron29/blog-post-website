// ReactBits-style Card component
// This is a styled card component that follows modern UI patterns
// You can replace this with actual reactbits.dev Card component if available

const Card = ({ children, title, footer, ...props }) => {
  return (
    <div
      style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        overflow: 'hidden',
        ...props.style,
      }}
      {...props}
    >
      {title && (
        <div
          style={{
            padding: '1.5rem',
            borderBottom: '1px solid #e5e7eb',
            fontSize: '1.25rem',
            fontWeight: '600',
          }}
        >
          {title}
        </div>
      )}
      <div style={{ padding: title || footer ? '1.5rem' : '0' }}>
        {children}
      </div>
      {footer && (
        <div
          style={{
            padding: '1.5rem',
            borderTop: '1px solid #e5e7eb',
            backgroundColor: '#f9fafb',
          }}
        >
          {footer}
        </div>
      )}
    </div>
  );
};

export default Card;

