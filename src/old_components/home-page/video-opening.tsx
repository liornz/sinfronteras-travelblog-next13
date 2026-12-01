import styles from './video-opening.module.scss';

const VideoOpening: React.FC = () => {
  return (
    <div className={styles.video_container}>
      <video autoPlay loop muted poster="/images/background/mapa-verde-small.jpg" className={styles.video} width="100%">
        <source src="/videos/sinfronteras-intro-hd.webm" type="video/webm" />
        <source src="/videos/sinfronteras-intro-hd.mp4" type="video/mp4" />
        Sorry, your browser does not support embedded videos.
      </video>
    </div>
  );
};

export default VideoOpening;
