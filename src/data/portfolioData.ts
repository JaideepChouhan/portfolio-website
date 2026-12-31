import studioPortrait from '../assets/images/studio_portrait_1798615603647.jpg';
import atelierDeskHero from '../assets/images/atelier_desk_hero_1798615604082.jpg';
import sparkHexapodPlate from '../assets/images/spark_hexapod_plate_1798615603891.jpg';
import lidarPlasterPlate from '../assets/images/lidar_plaster_plate_1798615604680.jpg';
import blenderArmPlate from '../assets/images/blender_arm_plate_1798615606471.jpg';
import leatherFolioCover from '../assets/images/leather_folio_cover_1798615606645.jpg';
import repoVoiceAi from '../assets/images/repo_voice_ai_1798639788153.jpg';
import repoVioSlam from '../assets/images/repo_vio_slam_1798639786440.jpg';
import repoEmbeddedPcb from '../assets/images/repo_embedded_pcb_1798639788072.jpg';
import repoPowerGrid from '../assets/images/repo_power_grid_1798639786666.jpg';
import repoTurretVision from '../assets/images/repo_turret_vision_1798639787344.jpg';
import type { RepoItem } from '../utils/portfolioLogic';

export const ASSETS = {
  studioPortrait,
  atelierDeskHero,
  sparkHexapodPlate,
  lidarPlasterPlate,
  blenderArmPlate,
  leatherFolioCover,
  repoVoiceAi,
  repoVioSlam,
  repoEmbeddedPcb,
  repoPowerGrid,
  repoTurretVision,
};

export const REPO_IMAGES: Record<NonNullable<RepoItem['visualKey']>, string> = {
  hexapod: sparkHexapodPlate,
  voice: repoVoiceAi,
  lidar: lidarPlasterPlate,
  arm: blenderArmPlate,
  circuit: repoEmbeddedPcb,
  radar: repoTurretVision,
  slam: repoVioSlam,
  grid: repoPowerGrid,
  sketch: atelierDeskHero,
};

export const PROFILE = {
  name: 'Jaideep Chouhan',
  studioName: 'The Robotics Atelier',
  roleLine: 'Robotics Engineer building machines that move, see, and speak.',
  motto: '“Let’s think which is never thought by anyone!”',
  location: 'Jaipur, Rajasthan, India',
  email: 'jaideepchouhan123@gmail.com',
  githubUsername: 'JaideepChouhan',
  links: {
    github: 'https://github.com/JaideepChouhan/',
    linkedin: 'https://www.linkedin.com/in/jd0214/',
    instagram: 'https://www.instagram.com/_jaideep_chouhan_/',
    x: 'https://x.com/JDchouhan22',
  },
  education:
    'Arya College of Engineering & IT, Jaipur (RTU Kota) · B.Tech ECE (Final Year) · CGPA 8.0/10',
  skills: [
    { label: 'Robotics', value: 'ROS 2 Jazzy, Nav2, FK/IK, Gait Planning, Sensor Fusion, Real-Time Control' },
    { label: 'Simulation', value: 'NVIDIA Isaac Sim, MATLAB, Simulink, Blender 4.3, Kinematic Modeling' },
    { label: 'Perception', value: 'Visual-Inertial SLAM, ORB/KLT, EKF, YOLOv8, LiDAR Point Clouds' },
    { label: 'Embedded', value: 'Jetson AGX Orin, Raspberry Pi, ESP32-CAM, Arduino, UART, I2C, SPI, CAN' },
  ],
};

export interface LifeChapter {
  index: string;
  title: string;
  summary: string;
}

export const LIFE_CHAPTERS: LifeChapter[] = [
  {
    index: 'Act I',
    title: 'Spark',
    summary: 'Breadboards, embedded telemetry for Smart India Hackathon, and founding AIR Revolutionaries.',
  },
  {
    index: 'Act II',
    title: 'Autonomy',
    summary: 'SPARK 12-DOF hexapod from Blender CAD to walking PLA, earning national podium finishes.',
  },
  {
    index: 'Act III',
    title: 'AI & Vision',
    summary: 'DTMPointNet2 LiDAR segmentation (93.97% val.), OpenVIO-SLAM, Kinect ROS 2, and DETROIT voice-AI.',
  },
  {
    index: 'Act IV',
    title: 'Leadership',
    summary: 'SPARK 2.0 on ROS 2 Jazzy, filed USGV patent, leading Arya Drones Club and ROBOLEAGUE.',
  },
];

export interface GalleryPlate {
  id: string;
  accession: string;
  title: string;
  medium: string;
  dimensions: string;
  image: string;
  curatorNote: string;
}

export const GALLERY_PLATES: GalleryPlate[] = [
  {
    id: 'plate-01',
    accession: 'Plate I',
    title: 'SPARK 12-DOF Hexapod — Elevation Study',
    medium: 'Matte PLA, Servo Brackets, Analytical IK & PCA9685',
    dimensions: '340 × 290 × 165 mm',
    image: sparkHexapodPlate,
    curatorNote:
      'Designed link-by-link inside Blender 4.3 before entering fabrication. Controlled through parameterized tripod, ripple, and wave gaits across Bluetooth, PS2, and ESP32-CAM links. Two-time national award winner.',
  },
  {
    id: 'plate-02',
    accession: 'Plate II',
    title: 'Topographic Relief — DTMPointNet2 Terrain Study',
    medium: 'LiDAR Point Cloud Classification (PyTorch · PointNet++)',
    dimensions: '93.97% Val. Accuracy',
    image: lidarPlasterPlate,
    curatorNote:
      'Translating dense aerial Indian village LiDAR clouds into clean bare-earth ground surfaces. Trained with Focal Loss, Stochastic Weight Averaging, self-training, and test-time augmentation.',
  },
  {
    id: 'plate-03',
    accession: 'Plate III',
    title: 'AIR0214 — Articulated Form & Silhouette',
    medium: 'Six-Axis Kinematic Modeling & Ceramic Finish Study',
    dimensions: 'Desktop Scale Study',
    image: blenderArmPlate,
    curatorNote:
      'An industrial design exercise balancing torque geometry with quiet sculptural poise—treating cable routing and bronze joint housings as visual composition rather than hidden hardware.',
  },
  {
    id: 'plate-04',
    accession: 'Plate IV',
    title: 'The Drafting Table — Morning Study',
    medium: 'Vernier Calipers, Prototype Joint & Studio Sketchbook',
    dimensions: 'Studio Monograph Plate',
    image: atelierDeskHero,
    curatorNote:
      'Where every autonomous system begins: quiet paper geometry, measured clearances, and tactile prototyping before a single ROS 2 node compiles.',
  },
];

export const CURATED_REPOS_FALLBACK: RepoItem[] = [
  {
    id: 'spark-hexapod-v1',
    name: 'SPARK-Hexapod-v1',
    description: '12-DOF hexapod from Blender CAD to analytical IK gaits with Bluetooth, PS2, and ESP32-CAM control.',
    language: 'Python',
    stars: 14,
    htmlUrl: 'https://github.com/JaideepChouhan/SPARK-Hexapod-v1',
    category: 'Robotics & ROS 2',
    visualKey: 'hexapod',
    featured: true,
  },
  {
    id: 'detroit',
    name: 'DETROIT',
    description: 'Async real-time voice-AI pipeline (VAD, STT, LLM, TTS via Pipecat & Docker) integrated with SPARK.',
    language: 'Python',
    stars: 9,
    htmlUrl: 'https://github.com/JaideepChouhan/DETROIT',
    category: 'AI & Perception',
    visualKey: 'voice',
    featured: true,
  },
  {
    id: 'openvio-slam',
    name: 'OpenVIO-SLAM',
    description: 'Monocular Visual-Inertial SLAM with MSCKF, ZUPT, planar-motion constraints, and ROS 2 Nav2 odometry.',
    language: 'Python',
    stars: 8,
    htmlUrl: 'https://github.com/JaideepChouhan/OpenVIO-SLAM',
    category: 'Robotics & ROS 2',
    visualKey: 'slam',
    featured: true,
  },
  {
    id: 'kinect-ros2',
    name: 'kinect_ros2',
    description: 'ROS 2 RGB-D Kinect v1 driver streaming PointCloud2, CameraInfo, and TF frames with tests.',
    language: 'Python',
    stars: 11,
    htmlUrl: 'https://github.com/JaideepChouhan/kinect_ros2',
    category: 'Robotics & ROS 2',
    visualKey: 'lidar',
    featured: true,
  },
  {
    id: 'dtmpointnet2',
    name: 'DTMPointNet2',
    description: 'PointNet++ LiDAR ground classification achieving 93.97% validation accuracy on aerial village scans.',
    language: 'Python',
    stars: 10,
    htmlUrl: 'https://github.com/JaideepChouhan/DTMPointNet2',
    category: 'AI & Perception',
    visualKey: 'lidar',
    featured: true,
  },
  {
    id: 'angad-system',
    name: 'Angad_System',
    description: 'Sentient power-grid monitoring and fault-protection guardian engineered for resilient distribution.',
    language: 'Python',
    stars: 6,
    htmlUrl: 'https://github.com/JaideepChouhan/Angad_System',
    category: 'Embedded',
    visualKey: 'grid',
    featured: true,
  },
  {
    id: 'smart-earthing',
    name: 'Smart-Earthing-Monitoring-System',
    description: 'Embedded safety and earthing impedance telemetry prototype built for Smart India Hackathon.',
    language: 'C++',
    stars: 5,
    htmlUrl: 'https://github.com/JaideepChouhan/Smart-Earthing-Monitoring-System',
    category: 'Embedded',
    visualKey: 'circuit',
    featured: true,
  },
  {
    id: 'tactical-rws',
    name: 'tactical-rws',
    description: 'Remote weapon station servo turret stabilization, control loop, and targeting software prototype.',
    language: 'Python',
    stars: 6,
    htmlUrl: 'https://github.com/JaideepChouhan/tactical-rws',
    category: 'Robotics & ROS 2',
    visualKey: 'radar',
    featured: true,
  },
  {
    id: 'spark-2-0',
    name: 'SPARK-2.0',
    description: 'Next-generation modular ROS 2 Jazzy legged robotics platform validated in simulation before hardware.',
    language: 'C++',
    stars: 4,
    htmlUrl: 'https://github.com/JaideepChouhan',
    category: 'Robotics & ROS 2',
    visualKey: 'hexapod',
  },
  {
    id: 'air0214-arm',
    name: 'AIR0214-Robotic-Arm',
    description: 'Six-axis articulated arm CAD assembly and forward/inverse kinematics studies designed in Blender 4.3.',
    language: 'Python',
    stars: 3,
    htmlUrl: 'https://github.com/JaideepChouhan',
    category: 'Creative',
    visualKey: 'arm',
  },
  {
    id: 'kitto-biped',
    name: 'Kitto-Biped',
    description: 'Compact bipedal form study balancing center-of-mass geometry, aesthetics, and approachable fabrication.',
    language: 'C++',
    stars: 2,
    htmlUrl: 'https://github.com/JaideepChouhan',
    category: 'Creative',
    visualKey: 'sketch',
  },
  {
    id: 'oa-cat-enclosure',
    name: 'OA-Cat-Enclosure',
    description: 'Modular tabletop enclosure and curved housing studies balancing ventilation and minimalist lines.',
    language: 'Blender',
    stars: 2,
    htmlUrl: 'https://github.com/JaideepChouhan',
    category: 'Creative',
    visualKey: 'sketch',
  },
  {
    id: 'drainage-ai-platform',
    name: 'GeoDrain-AI',
    description: 'AI-assisted terrain elevation and urban drainage planning platform built for spatial intelligence.',
    language: 'Python',
    stars: 3,
    htmlUrl: 'https://github.com/JaideepChouhan',
    category: 'AI & Perception',
    visualKey: 'lidar',
  },
  {
    id: 'esp32-cam-stream',
    name: 'ESP32-CAM-Teleop',
    description: 'Low-latency MJPEG telemetry bridge pairing ESP32-CAM modules with mobile rover interfaces.',
    language: 'C++',
    stars: 4,
    htmlUrl: 'https://github.com/JaideepChouhan',
    category: 'Embedded',
    visualKey: 'circuit',
  },
  {
    id: 'pca9685-gait-lab',
    name: 'PCA9685-Gait-Lab',
    description: 'Servo calibration matrix and phase-offset tuning utilities for multi-legged walking machines.',
    language: 'C++',
    stars: 3,
    htmlUrl: 'https://github.com/JaideepChouhan',
    category: 'Embedded',
    visualKey: 'hexapod',
  },
  {
    id: 'isaac-sim-studies',
    name: 'IsaacSim-Kinematic-Scenes',
    description: 'Rigid-body articulation and terrain lighting setups exploring realistic robotics simulation.',
    language: 'Python',
    stars: 2,
    htmlUrl: 'https://github.com/JaideepChouhan',
    category: 'Robotics & ROS 2',
    visualKey: 'arm',
  },
  {
    id: 'yolov8-field-vision',
    name: 'YOLOv8-Field-Detector',
    description: 'Compact object-detection pipeline tuned for edge inference on Jetson and Raspberry Pi nodes.',
    language: 'Python',
    stars: 3,
    htmlUrl: 'https://github.com/JaideepChouhan',
    category: 'AI & Perception',
    visualKey: 'radar',
  },
  {
    id: 'portfolio-monograph-notes',
    name: 'Atelier-Field-Notes',
    description: 'Drafting notes, schematic experiments, and robotics design logs across engineering builds.',
    language: 'Markdown',
    stars: 1,
    htmlUrl: 'https://github.com/JaideepChouhan',
    category: 'Creative',
    visualKey: 'sketch',
  },
];

export interface RoadmapStop {
  id: string;
  stopLabel: string;
  name: string;
  discipline: string;
  summary: string;
  highlight?: string;
  githubUrl?: string;
  image: string;
}

export const CREATIVE_ROADMAP: RoadmapStop[] = [
  {
    id: 'smart-earthing',
    stopLabel: 'Stop 01',
    name: 'Smart Earthing',
    discipline: 'Embedded Telemetry',
    summary: 'Real-time earthing impedance monitoring and safety alerting system built with Arduino and ESP32.',
    highlight: 'Smart India Hackathon',
    githubUrl: 'https://github.com/JaideepChouhan/Smart-Earthing-Monitoring-System',
    image: atelierDeskHero,
  },
  {
    id: 'spark-hexapod',
    stopLabel: 'Stop 02',
    name: 'SPARK Hexapod',
    discipline: 'Legged Robotics',
    summary: '12-DOF walking robot featuring analytical IK, tripod/ripple/wave gaits, and multi-modal teleoperation.',
    highlight: '2× National Winner',
    githubUrl: 'https://github.com/JaideepChouhan/SPARK-Hexapod-v1',
    image: sparkHexapodPlate,
  },
  {
    id: 'dtmpointnet2',
    stopLabel: 'Stop 03',
    name: 'DTMPointNet2',
    discipline: 'LiDAR Perception',
    summary: 'PointNet++ model classifying dense aerial village LiDAR point clouds into clean bare-earth terrain.',
    highlight: '93.97% Val. Accuracy',
    githubUrl: 'https://github.com/JaideepChouhan/DTMPointNet2',
    image: lidarPlasterPlate,
  },
  {
    id: 'openvio-slam',
    stopLabel: 'Stop 04',
    name: 'OpenVIO-SLAM',
    discipline: 'Visual-Inertial SLAM',
    summary: 'Monocular VIO pipeline with MSCKF, ZUPT, planar-motion constraints, and live ROS 2 Nav2 odometry.',
    highlight: 'ROS 2 & Nav2',
    githubUrl: 'https://github.com/JaideepChouhan/OpenVIO-SLAM',
    image: atelierDeskHero,
  },
  {
    id: 'kinect-ros2',
    stopLabel: 'Stop 05',
    name: 'Kinect ROS 2',
    discipline: 'Sensor Driver',
    summary: 'Production-style ROS 2 RGB-D Kinect v1 driver streaming PointCloud2, CameraInfo, and calibrated TF trees.',
    highlight: 'Open-Source Driver',
    githubUrl: 'https://github.com/JaideepChouhan/kinect_ros2',
    image: lidarPlasterPlate,
  },
  {
    id: 'detroit-voice',
    stopLabel: 'Stop 06',
    name: 'DETROIT Voice AI',
    discipline: 'Async Voice Pipeline',
    summary: 'Real-time voice intelligence combining VAD, STT, LLM, and TTS inside Docker to command SPARK naturally.',
    highlight: 'Pipecat + Docker',
    githubUrl: 'https://github.com/JaideepChouhan/DETROIT',
    image: blenderArmPlate,
  },
];

export const BLENDER_ROADMAP: RoadmapStop[] = [
  {
    id: 'drafting-desk',
    stopLabel: 'Study I',
    name: 'Drafting Table',
    discipline: 'Mechanical Layout',
    summary: 'Initial mechanical layout and schematic proportion studies.',
    image: atelierDeskHero,
  },
  {
    id: 'spark-cad',
    stopLabel: 'Study II',
    name: 'SPARK Hexapod CAD',
    discipline: 'Blender 4.3 Assembly',
    summary: 'Link-by-link articulated leg geometry sculpted in Blender 4.3.',
    image: sparkHexapodPlate,
  },
  {
    id: 'air0214-arm',
    stopLabel: 'Study III',
    name: 'AIR0214 Arm',
    discipline: 'Industrial Form Study',
    summary: 'Six-axis kinematic arm rendered in stone-ceramic and satin bronze.',
    image: blenderArmPlate,
  },
  {
    id: 'lidar-relief',
    stopLabel: 'Study IV',
    name: 'Terrain Relief',
    discipline: 'Spatial Visualization',
    summary: 'Topographic LiDAR surface relief study sculpted from real terrain data.',
    image: lidarPlasterPlate,
  },
];

export interface CertificatePlate {
  id: string;
  plateNumber: string;
  category: string;
  title: string;
  issuer: string;
  detail: string;
  credentialNote: string;
  isCover?: boolean;
}

export const CERTIFICATE_PLATES: CertificatePlate[] = [
  {
    id: 'folio-cover',
    plateNumber: 'Cover',
    category: 'Bound Archive',
    title: 'Honors & Verified Credentials',
    issuer: 'Jaideep Chouhan',
    detail: 'Scroll to turn pages.',
    credentialNote: '6 Plates · Awards, Patent & Certifications',
    isCover: true,
  },
  {
    id: 'awards-patent',
    plateNumber: 'Plate I',
    category: 'Awards & Patent',
    title: 'National Podiums & Filed Patent',
    issuer: 'Vigyan Bharti · IEEE JECRC · StartupExpo',
    detail:
      'Runner-up at Tek-Connect (Vigyan Bharti), 2nd Runner-up at IEEE JECRC Robotics for the SPARK 12-DOF Hexapod, StartupExpo 4th Place, and a filed patent for an Unmanned Surveillance Ground Vehicle (USGV, in progress).',
    credentialNote: 'Official IEEE JECRC rank aligned to résumé record (2nd Runner-up).',
  },
  {
    id: 'mathworks-simulink',
    plateNumber: 'Plate II',
    category: 'Simulation Certification',
    title: 'MATLAB & Simulink Onramp',
    issuer: 'MathWorks',
    detail:
      'Hands-on foundation in continuous control loops, signal modeling, dynamic systems simulation, and kinematic workflow scripting inside MATLAB and Simulink.',
    credentialNote: 'Verified Certificate · Modeling & Control',
  },
  {
    id: 'opencv-python',
    plateNumber: 'Plate III',
    category: 'Perception & Code',
    title: 'Python Bootcamp Certification',
    issuer: 'OpenCV University',
    detail:
      'Core computational Python fluency supporting computer vision, NumPy matrix kinematics, ORB/KLT visual tracking, and ROS 2 perception nodes.',
    credentialNote: 'Verified Certificate · Computer Vision Track',
  },
  {
    id: 'nsdc-drone-iot',
    plateNumber: 'Plate IV',
    category: 'National Skill Credential',
    title: 'Drone Developer & IoT Software Analyst',
    issuer: 'NSDC (National Skill Development Corporation)',
    detail:
      'Dual applied training in UAV systems architecture, flight autonomy principles, embedded telemetry pipelines, and connected IoT software workflows.',
    credentialNote: 'Verified National Credential · Aerospace & IoT',
  },
  {
    id: 'nielit-embedded-vlsi',
    plateNumber: 'Plate V',
    category: 'Hardware Foundations',
    title: 'Embedded & VLSI for Beginners',
    issuer: 'NIELIT',
    detail:
      'Foundational digital design, microcontroller interfacing, peripheral communication protocols (UART, I2C, SPI), and low-level hardware verification.',
    credentialNote: 'Verified Certificate · Electronics & Embedded',
  },
  {
    id: 'google-cloud-genai',
    plateNumber: 'Plate VI',
    category: 'Artificial Intelligence',
    title: 'Generative AI & Large Language Models',
    issuer: 'Google Cloud',
    detail:
      'Architectural grounding in modern foundation models, prompt design, and multimodal orchestration—applied directly within the DETROIT voice-AI pipeline for SPARK.',
    credentialNote: 'Verified Certificate · Applied AI',
  },
];

export const EXPERIENCE_SUMMARY = [
  {
    role: 'Robotics & Embedded Systems Project Lead',
    org: 'AIR Revolutionaries · Independent Robotics R&D',
    note: 'Led 15+ robotics and embedded projects across electronics, firmware, ROS 2 software, and vision.',
  },
  {
    role: 'Lead, Arya Drones Club',
    org: 'Arya College of Engineering & IT',
    note: 'Organised Geospatial Intelligence Hackathon and ROBOLEAGUE drone-racing events.',
  },
  {
    role: 'Business Development Executive (Intern)',
    org: 'Vaayu Robotics, Bhopal (Remote)',
    note: 'Conducted B2B outreach to 450+ decision-makers, robotics market research, and proposal documentation.',
  },
];
