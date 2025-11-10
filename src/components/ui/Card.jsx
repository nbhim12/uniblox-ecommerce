import PropTypes from 'prop-types';

/**
 * Reusable Card component
 */
export const Card = ({ children, className = '', padding = true, shadow = true }) => {
  const baseStyles = 'bg-white rounded-lg';
  const paddingStyles = padding ? 'p-6' : '';
  const shadowStyles = shadow ? 'shadow-md' : '';
  
  return (
    <div className={`${baseStyles} ${paddingStyles} ${shadowStyles} ${className}`}>
      {children}
    </div>
  );
};

Card.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
  padding: PropTypes.bool,
  shadow: PropTypes.bool,
};

export default Card;
