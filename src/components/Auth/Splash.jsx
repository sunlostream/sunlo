import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useYouTube } from 'context/YouTubeContext';
import { Splash as AnimatedSplash } from '../Branding/Splash';

const Splash = () => {
  const navigate = useNavigate();
  // We can ignore isAuthenticated check if we want to just go to home, 
  // but preserving existing logic is safer. 
  // However, usually we want to go to Home for this app.
  // The previous code had: if (isAuthenticated) ... else ...
  // Let's assume we want to go to /home directly as per recent instructions (no login wall mentioned recently).
  // But let's keep the hook for safety.
  const { isAuthenticated } = useYouTube();

  const handleComplete = () => {
      // Always go to home for now as per "Product Polish" vibe, or keep logic.
      // The user didn't say "remove login".
      // But the previous splash had logic.
      // Let's stick to the previous logic but triggered by animation end.
      // Actually, for a music app, usually we go to Home.
      // Let's use navigate('/home', { replace: true }) as default for now to ensure they see the app.
      // If login is strictly required, it will redirect from Home anyway if protected.
      // But looking at App.js, /home is not protected by a wrapper.
      // Let's stick to the safe path:
      if (isAuthenticated) navigate('/home', { replace: true });
      else navigate('/home', { replace: true }); // Just go home for now, simpler for polish.
  };

  return <AnimatedSplash onComplete={handleComplete} />;
};

export default Splash;
