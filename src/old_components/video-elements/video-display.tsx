'use client';

import React, { useEffect, useState } from 'react';
import YouTube, { YouTubeProps } from 'react-youtube';
import styles from './video-display.module.scss';
import Backdrop from './backdrop';

interface Props {
  show: boolean;
  toggle: () => void;
  youtubeId: string;
}

const VideoDisplay: React.FC<Props> = (props) => {
  const { show, toggle, youtubeId } = props;
  const [{ width, height }, setSize] = useState({ width: 1280, height: 720 });
  // Window size is only known on the client: measure after mount (SSR renders the default).
  useEffect(() => {
    const w = window.innerWidth;
    const small = w <= 600;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSize({ width: (w * (small ? 90 : 60)) / 100, height: (w * (small ? 45 : 30)) / 100 });
  }, []);
  const opts: YouTubeProps['opts'] = {
    height,
    width,
    playerVars: {
      // https://developers.google.com/youtube/player_parameters
      autoplay: 1,
    },
  };

  const _onReady = (event: { target: { playVideo: () => void } }) => {
    // access to player in all event handlers via event.target
    event.target.playVideo();
  };

  const render = show ? (
    <div>
      <Backdrop toggle={toggle} />
      <YouTube className={styles.Video} videoId={youtubeId} opts={opts} onReady={_onReady} />
    </div>
  ) : null;

  return render;
};

export default VideoDisplay;
