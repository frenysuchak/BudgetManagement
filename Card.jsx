import { classNames } from '../../lib/utils';

export default function Card({ children, className = '', tone = 'light' }) {
  return (
    <div
      className={classNames(
        tone === 'dark' ? 'glass-panel text-white' : 'surface-card',
        className,
      )}
    >
      {children}
    </div>
  );
}
