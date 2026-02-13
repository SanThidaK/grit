export const GermanFlag = ({ active }: { active: boolean }) => (
  <svg 
    viewBox="0 0 5 3" 
    className={`w-6 h-auto rounded-sm shadow-sm transition-all duration-300 ${
      active ? 'grayscale-0 scale-110' : 'grayscale opacity-60 hover:grayscale-0'
    }`}
  >
    {/* Black Stripe */}
    <rect width="5" height="1" fill="#000" />
    {/* Red Stripe */}
    <rect width="5" height="1" y="1" fill="#D00" />
    {/* Gold Stripe */}
    <rect width="5" height="1" y="2" fill="#FFCE00" />
  </svg>
);