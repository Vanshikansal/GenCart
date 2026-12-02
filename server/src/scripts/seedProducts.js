import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import config from '../config/index.js';
import User from '../models/User.js';
import VendorProfile from '../models/VendorProfile.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import logger from '../utils/logger.js';

const categoryData = [
  {
    name: 'Electronics',
    slug: 'electronics',
    description: 'Cutting-edge gadgets, embedded modules, and smart electronic essentials.',
    icon: 'Cpu',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80',
    displayOrder: 1,
  },
  {
    name: 'Computing',
    slug: 'computing',
    description: 'High-performance ultrabooks, AI workstations, and high-refresh monitors.',
    icon: 'Laptop',
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&auto=format&fit=crop&q=80',
    displayOrder: 2,
  },
  {
    name: 'Audio & Sound',
    slug: 'audio-sound',
    description: 'Spatial audio headphones, planar magnetic monitors, and wireless sound systems.',
    icon: 'Headphones',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
    displayOrder: 3,
  },
  {
    name: 'Smart Home',
    slug: 'smart-home',
    description: 'Matter-enabled ambient lighting, security hubs, and smart energy monitors.',
    icon: 'Home',
    image: 'https://images.unsplash.com/photo-1558002038-1055907df827?w=800&auto=format&fit=crop&q=80',
    displayOrder: 4,
  },
  {
    name: 'Wearables',
    slug: 'wearables',
    description: 'Biometric smart rings, sapphire GPS fitness watches, and AR glasses.',
    icon: 'Watch',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
    displayOrder: 5,
  },
  {
    name: 'Gaming',
    slug: 'gaming',
    description: 'Rapid-trigger mechanical keyboards, lightweight mice, and OLED battle-stations.',
    icon: 'Gamepad2',
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/Car_1_wireless_charging_pad_of_CR400AF-AS-2483_%2820260412202742%29.jpg/960px-Car_1_wireless_charging_pad_of_CR400AF-AS-2483_%2820260412202742%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
    displayOrder: 6,
  },
  {
    name: 'Cameras & Optics',
    slug: 'cameras-optics',
    description: 'Cinematic full-frame cameras, prime lenses, action gimbals, and creator lighting.',
    icon: 'Camera',
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&auto=format&fit=crop&q=80',
    displayOrder: 7,
  },
  {
    name: 'Accessories & Power',
    slug: 'accessories-power',
    description: 'GaN ultra-fast travel bricks, Thunderbolt 4 docks, and magnetic power banks.',
    icon: 'Zap',
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/Car_1_wireless_charging_pad_of_CR400AF-AS-2483_%2820260412202742%29.jpg/960px-Car_1_wireless_charging_pad_of_CR400AF-AS-2483_%2820260412202742%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
    displayOrder: 8,
  },
];

const vendorData = [
  {
    name: 'Nexus Tech Store',
    email: 'vendor@gencart.com',
    password: 'Vendor@GenCart2026',
    storeName: 'Nexus Tech Flagship Store',
    slug: 'nexus-tech-store',
    description: 'Premier supplier of high-end computing components, ultrabooks, and studio gear.',
    status: 'approved',
    userStatus: 'active',
    logo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80',
    banner: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&auto=format&fit=crop&q=80',
    rating: { average: 4.9, count: 240 },
  },
  {
    name: 'Quantum Gadgets',
    email: 'quantum@vendors.com',
    password: 'Vendor@GenCart2026',
    storeName: 'Quantum Innovations',
    slug: 'quantum-innovations',
    description: 'Smart robotics, micro-controllers, and connected sensors for engineers.',
    status: 'approved',
    userStatus: 'active',
    logo: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=200&auto=format&fit=crop&q=80',
    banner: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&auto=format&fit=crop&q=80',
    rating: { average: 4.8, count: 185 },
  },
  {
    name: 'AudioCraft Sound Lab',
    email: 'audiocraft@vendors.com',
    password: 'Vendor@GenCart2026',
    storeName: 'AudioCraft Acoustic Studio',
    slug: 'audiocraft-acoustics',
    description: 'Audiophile headphones, studio DACs, and noise-cancelling acoustic solutions.',
    status: 'approved',
    userStatus: 'active',
    logo: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=200&auto=format&fit=crop&q=80',
    banner: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1200&auto=format&fit=crop&q=80',
    rating: { average: 4.9, count: 320 },
  },
  {
    name: 'CyberEdge Gaming',
    email: 'cyberedge@vendors.com',
    password: 'Vendor@GenCart2026',
    storeName: 'CyberEdge Esports Gear',
    slug: 'cyberedge-esports',
    description: 'Ultra-low latency competitive hardware, ergonomic mice, and gaming setups.',
    status: 'approved',
    userStatus: 'active',
    logo: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=200&auto=format&fit=crop&q=80',
    banner: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1200&auto=format&fit=crop&q=80',
    rating: { average: 4.7, count: 210 },
  },
  {
    name: 'Horizon Smart Living',
    email: 'horizon@vendors.com',
    password: 'Vendor@GenCart2026',
    storeName: 'Horizon Home Technologies',
    slug: 'horizon-technologies',
    description: 'Matter automation controllers, smart climate panels, and biometric lock systems.',
    status: 'pending', // Pending vendor for testing approval flow
    userStatus: 'pending',
    logo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=200&auto=format&fit=crop&q=80',
    banner: 'https://images.unsplash.com/photo-1558002038-1055907df827?w=1200&auto=format&fit=crop&q=80',
    rating: { average: 0, count: 0 },
  },
];

// Product seed blueprints (13 items per category across 8 categories = 104 products)
const rawProductTemplates = [
  {
    "category": "electronics",
    "title": "Raspberry Pi 5 Developer Kit 8GB",
    "brand": "Raspberry Pi",
    "price": 99.99,
    "discount": 10,
    "stock": 45,
    "description": "Next-gen single-board computer featuring a 2.4GHz quad-core 64-bit Arm Cortex-A76 CPU with PCIe 2.0 connectivity and dual 4Kp60 HDMI display outputs.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Raspberry_Pi_B_Circuit_Board.jpg/960px-Raspberry_Pi_B_Circuit_Board.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "iot",
      "embedded",
      "developer",
      "hardware"
    ],
    "attributes": {
      "RAM": "8GB LPDDR4X",
      "CPU": "Quad Cortex-A76",
      "Ports": "2x USB 3.0, 2x Micro-HDMI"
    },
    "ratings": {
      "average": 4.9,
      "count": 184
    }
  },
  {
    "category": "electronics",
    "title": "Flipper Zero Multi-Tool Device",
    "brand": "Flipper",
    "price": 169,
    "discount": 0,
    "stock": 12,
    "description": "Portable multi-tool device for geeks, hardware pentesters, and hobbyists in a cyber-bionic body with Sub-1GHz, RFID, NFC, and GPIO modules.",
    "image": "https://images.unsplash.com/photo-1563770660941-20978e870e26?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "rfid",
      "security",
      "portable",
      "iot"
    ],
    "attributes": {
      "Display": "1.4-inch Monochrome LCD",
      "Frequency": "300-928MHz",
      "Battery": "2000mAh"
    },
    "ratings": {
      "average": 4.8,
      "count": 92
    }
  },
  {
    "category": "electronics",
    "title": "Arduino Giga R1 WiFi Board",
    "brand": "Arduino",
    "price": 76.5,
    "discount": 5,
    "stock": 30,
    "description": "High-performance dual-core 32-bit microcontroller with STM32H747XI, Bluetooth LE, WiFi, and 76 GPIO pins for smart robotics.",
    "image": "https://images.unsplash.com/photo-1553406830-ef2513450d76?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "arduino",
      "robotics",
      "diy",
      "wifi"
    ],
    "attributes": {
      "Microcontroller": "STM32H747XI Dual Core",
      "Wireless": "Murata 1DX",
      "Pins": "76 Digital"
    },
    "ratings": {
      "average": 4.7,
      "count": 48
    }
  },
  {
    "category": "electronics",
    "title": "Miniature Thermal Imaging Camera Module",
    "brand": "FLIR",
    "price": 249.99,
    "discount": 15,
    "stock": 8,
    "description": "Long-wave infrared micro-thermal camera sensor core for smartphone diagnostics and drone integration.",
    "image": "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "thermal",
      "sensor",
      "infrared",
      "optics"
    ],
    "attributes": {
      "Resolution": "160x120",
      "Sensitivity": "<50mK",
      "Interface": "SPI / I2C"
    },
    "ratings": {
      "average": 4.6,
      "count": 34
    }
  },
  {
    "category": "electronics",
    "title": "Hakko FX-888D Digital Soldering Station",
    "brand": "Hakko",
    "price": 114.99,
    "discount": 0,
    "stock": 25,
    "description": "Reliable digital soldering station with temperature lock, rapid thermal recovery, and ceramic heating element.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f1/Raspberry_Pi_4_Model_B_-_Side.jpg/960px-Raspberry_Pi_4_Model_B_-_Side.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "soldering",
      "tools",
      "maker",
      "repair"
    ],
    "attributes": {
      "Power": "70W",
      "Temperature": "120°F - 899°F",
      "Stability": "±1.8°F"
    },
    "ratings": {
      "average": 4.9,
      "count": 112
    }
  },
  {
    "category": "electronics",
    "title": "USB Logic Analyzer 16-Channel 100MHz",
    "brand": "Saleae",
    "price": 189,
    "discount": 10,
    "stock": 14,
    "description": "High-speed 16-channel logic analyzer with digital protocol decoding for I2C, SPI, UART, and CAN bus debugging.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/Raspberry_PI_2.jpg/960px-Raspberry_PI_2.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "debug",
      "logic",
      "analyzer",
      "hardware"
    ],
    "attributes": {
      "Channels": "16 Digital",
      "SampleRate": "100MS/s",
      "Voltage": "1.2V - 5.5V"
    },
    "ratings": {
      "average": 4.8,
      "count": 65
    }
  },
  {
    "category": "electronics",
    "title": "Benchtop DC Regulated Power Supply 30V 10A",
    "brand": "Rigol",
    "price": 159.99,
    "discount": 20,
    "stock": 19,
    "description": "High precision adjustable switching DC power supply with 4-digit LED display and over-voltage protection.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/87/Raspberry_PI_B%2B.jpg/960px-Raspberry_PI_B%2B.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "power",
      "lab",
      "bench",
      "tools"
    ],
    "attributes": {
      "Output": "0-30V / 0-10A",
      "Resolution": "0.01V / 0.001A",
      "Noise": "<30mVrms"
    },
    "ratings": {
      "average": 4.7,
      "count": 53
    }
  },
  {
    "category": "electronics",
    "title": "ESP32-S3 AI Vision Development Kit",
    "brand": "Espressif",
    "price": 38.5,
    "discount": 0,
    "stock": 3,
    "description": "Dual-core Xtensa LX7 MCU with 2.4GHz Wi-Fi, BLE 5.0, onboard OV2640 camera, and LCD touch screen for edge AI computer vision.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/df/Raspberry_PI_hdmi-vga_connector.jpg/960px-Raspberry_PI_hdmi-vga_connector.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "esp32",
      "ai",
      "vision",
      "camera"
    ],
    "attributes": {
      "MCU": "ESP32-S3 240MHz",
      "Camera": "2MP OV2640",
      "Display": "2.4-inch IPS"
    },
    "ratings": {
      "average": 4.5,
      "count": 29
    }
  },
  {
    "category": "electronics",
    "title": "Siglent SDS1104X-E 100MHz 4-Channel Oscilloscope",
    "brand": "Siglent",
    "price": 379,
    "discount": 8,
    "stock": 9,
    "description": "Super Phosphor 4-channel digital oscilloscope with 1GSa/s sampling rate and 14Mpts deep memory.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/Raspberry_Pi_Pico_top_and_bottom.jpg/960px-Raspberry_Pi_Pico_top_and_bottom.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "scope",
      "oscilloscope",
      "lab",
      "engineering"
    ],
    "attributes": {
      "Bandwidth": "100MHz",
      "Channels": "4 Analog",
      "Display": "7-inch Color TFT"
    },
    "ratings": {
      "average": 4.9,
      "count": 142
    }
  },
  {
    "category": "electronics",
    "title": "NVIDIA Jetson Orin Nano Developer Kit",
    "brand": "NVIDIA",
    "price": 499,
    "discount": 0,
    "stock": 7,
    "description": "Up to 40 TOPS of AI performance for edge computing, robotics, and generative AI vision in a compact 7W form factor.",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/2a/Raspberry_Pi_4_B.png?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
    "tags": [
      "nvidia",
      "edge-ai",
      "robotics",
      "cuda"
    ],
    "attributes": {
      "Compute": "40 TOPS AI",
      "Memory": "8GB 128-bit LPDDR5",
      "Power": "7W - 15W"
    },
    "ratings": {
      "average": 4.9,
      "count": 88
    }
  },
  {
    "category": "electronics",
    "title": "Precision Anti-Static Electronics Screwdriver Kit 64-in-1",
    "brand": "iFixit",
    "price": 39.95,
    "discount": 0,
    "stock": 80,
    "description": "Complete bit set engineered for smartphones, laptops, drones, game consoles, and optical equipment repair.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e7/Raspberry_Pi_5.jpg/960px-Raspberry_Pi_5.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "tools",
      "repair",
      "screws",
      "ifixit"
    ],
    "attributes": {
      "Bits": "64 S2 Steel",
      "Handle": "Anodized Aluminum",
      "Case": "Magnetic Closure"
    },
    "ratings": {
      "average": 4.9,
      "count": 320
    }
  },
  {
    "category": "electronics",
    "title": "Stereo Microscope for SMD Soldering & Inspection",
    "brand": "AmScope",
    "price": 289,
    "discount": 12,
    "stock": 5,
    "description": "Trinocular zoom stereo microscope 3.5X-90X with LED ring light and heavy-duty boom stand for microscopic circuit inspection.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/Raspberry_Pi_5_Board.jpg/960px-Raspberry_Pi_5_Board.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "microscope",
      "inspection",
      "smd",
      "soldering"
    ],
    "attributes": {
      "Magnification": "3.5X - 90X",
      "Light": "144-LED Ring",
      "Stand": "Dual Arm Boom"
    },
    "ratings": {
      "average": 4.8,
      "count": 61
    }
  },
  {
    "category": "electronics",
    "title": "Smart Digital Multimeter with Bluetooth Logging",
    "brand": "Klein Tools",
    "price": 69.99,
    "discount": 10,
    "stock": 35,
    "description": "True RMS auto-ranging digital multimeter with wireless smartphone data logging and non-contact voltage testing.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/af/Raspberry_Pi_Pico_WH_top_and_bottom_with_soldered_pins.jpg/960px-Raspberry_Pi_Pico_WH_top_and_bottom_with_soldered_pins.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "multimeter",
      "tester",
      "voltage",
      "bluetooth"
    ],
    "attributes": {
      "Category": "CAT IV 600V",
      "Display": "6000 Count Backlit",
      "Connectivity": "BLE 5.0"
    },
    "ratings": {
      "average": 4.7,
      "count": 77
    }
  },
  {
    "category": "computing",
    "title": "MacBook Pro 16-inch M3 Max (36GB RAM, 1TB SSD)",
    "brand": "Apple",
    "price": 3499,
    "discount": 5,
    "stock": 15,
    "description": "Engineered for extreme performance with a 14-core CPU, 30-core GPU, Liquid Retina XDR display, and up to 22 hours of battery life.",
    "image": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "macbook",
      "apple",
      "m3-max",
      "laptop",
      "pro"
    ],
    "attributes": {
      "Screen": "16.2-inch Liquid Retina XDR",
      "Chip": "Apple M3 Max",
      "RAM": "36GB Unified"
    },
    "ratings": {
      "average": 4.9,
      "count": 210
    }
  },
  {
    "category": "computing",
    "title": "Dell XPS 14 OLED Ultrabook Intel Core Ultra 7",
    "brand": "Dell",
    "price": 1899,
    "discount": 10,
    "stock": 22,
    "description": "Stunning 3.2K OLED InfinityEdge touch display, CNC aluminum chassis with Gorilla Glass 3 palm-rest, and NVIDIA RTX 4050 graphics.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Logic_Board_of_MacBook_Pro_Laptop_%28Motherboard%29_%2817304506139%29.jpg/960px-Logic_Board_of_MacBook_Pro_Laptop_%28Motherboard%29_%2817304506139%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "dell",
      "xps",
      "oled",
      "laptop",
      "intel"
    ],
    "attributes": {
      "Display": "14.5-inch 3.2K 120Hz OLED",
      "CPU": "Intel Core Ultra 7 155H",
      "GPU": "NVIDIA RTX 4050 6GB"
    },
    "ratings": {
      "average": 4.8,
      "count": 95
    }
  },
  {
    "category": "computing",
    "title": "Samsung Odyssey Neo G9 57-inch Dual 4K Curved Monitor",
    "brand": "Samsung",
    "price": 1999.99,
    "discount": 25,
    "stock": 4,
    "description": "World first Dual UHD 57-inch gaming monitor with 1000R curvature, Quantum Mini-LED backlighting, 240Hz refresh rate, and 1ms response time.",
    "image": "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "monitor",
      "curved",
      "4k",
      "gaming",
      "samsung"
    ],
    "attributes": {
      "Size": "57-inch 32:9",
      "Resolution": "7680x2160",
      "Refresh": "240Hz"
    },
    "ratings": {
      "average": 4.8,
      "count": 128
    }
  },
  {
    "category": "computing",
    "title": "LG UltraFine 32-inch 4K Nano IPS Ergo Monitor",
    "brand": "LG",
    "price": 699,
    "discount": 15,
    "stock": 18,
    "description": "Ergonomic arm monitor with DCI-P3 95% color accuracy, USB-C 60W power delivery, and HDR10 support for creative workflows.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/US_keyboard_on_MacBook_Pro_15-inch_2018.jpg/960px-US_keyboard_on_MacBook_Pro_15-inch_2018.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "monitor",
      "ergonomic",
      "creator",
      "4k",
      "usb-c"
    ],
    "attributes": {
      "Panel": "Nano IPS 4K",
      "ErgoStand": "Extend/Retract/Swivel",
      "Ports": "USB-C, HDMI, DP"
    },
    "ratings": {
      "average": 4.7,
      "count": 84
    }
  },
  {
    "category": "computing",
    "title": "ThinkPad X1 Carbon Gen 12 (Intel Core Ultra 5)",
    "brand": "Lenovo",
    "price": 1649,
    "discount": 12,
    "stock": 20,
    "description": "Legendary business ultrabook weighing just 2.42 lbs with military-grade durability, TrackPoint navigation, and AI-assisted battery tuning.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/MacBook_Pro_13_%28M1%2C_2020%29.jpg/960px-MacBook_Pro_13_%28M1%2C_2020%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "lenovo",
      "thinkpad",
      "business",
      "ultrabook"
    ],
    "attributes": {
      "Weight": "1.09 kg",
      "Battery": "Up to 18 Hours",
      "Security": "Fingerprint + dTPM 2.0"
    },
    "ratings": {
      "average": 4.8,
      "count": 140
    }
  },
  {
    "category": "computing",
    "title": "ASUS ROG Zephyrus G16 OLED Gaming Laptop",
    "brand": "ASUS",
    "price": 2199.99,
    "discount": 8,
    "stock": 11,
    "description": "Ultra-slim CNC aluminum gaming laptop powered by AMD Ryzen 9 AI processor, NVIDIA RTX 4080, and a 2.5K 240Hz ROG Nebula OLED display.",
    "image": "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "asus",
      "rog",
      "gaming-laptop",
      "rtx4080",
      "oled"
    ],
    "attributes": {
      "GPU": "RTX 4080 12GB",
      "Display": "2.5K 240Hz OLED",
      "Chassis": "1.49cm Thin"
    },
    "ratings": {
      "average": 4.9,
      "count": 115
    }
  },
  {
    "category": "computing",
    "title": "CalDigit TS4 Thunderbolt 4 Station 18-Port Dock",
    "brand": "CalDigit",
    "price": 399.95,
    "discount": 0,
    "stock": 35,
    "description": "The ultimate docking hub with 98W host charging, 2.5 Gigabit Ethernet, dual display outputs, and 5 USB-A + 3 USB-C ports.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Teardown_of_MacBook_Pro_16_inch_laptop.jpg/960px-Teardown_of_MacBook_Pro_16_inch_laptop.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "dock",
      "thunderbolt4",
      "hub",
      "mac",
      "windows"
    ],
    "attributes": {
      "Ports": "18 Total",
      "HostCharging": "98W Power Delivery",
      "Network": "2.5GbE"
    },
    "ratings": {
      "average": 4.9,
      "count": 240
    }
  },
  {
    "category": "computing",
    "title": "Logitech MX Master 3S Wireless Performance Mouse",
    "brand": "Logitech",
    "price": 99.99,
    "discount": 10,
    "stock": 65,
    "description": "Ergonomic icon mouse with 8000 DPI track-on-glass sensor, quiet click switches, and MagSpeed electromagnetic scrolling.",
    "image": "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "mouse",
      "productivity",
      "logitech",
      "wireless"
    ],
    "attributes": {
      "DPI": "8,000 DPI",
      "Battery": "70 Days",
      "Scroll": "MagSpeed Electromagnetic"
    },
    "ratings": {
      "average": 4.9,
      "count": 540
    }
  },
  {
    "category": "computing",
    "title": "Logitech MX Keys S Advanced Illuminated Keyboard",
    "brand": "Logitech",
    "price": 109.99,
    "discount": 5,
    "stock": 40,
    "description": "Precision low-profile wireless keyboard with smart backlighting, spherically-dished keycaps, and multi-device Easy-Switch pairing.",
    "image": "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "keyboard",
      "logitech",
      "productivity",
      "wireless"
    ],
    "attributes": {
      "Layout": "Full Size",
      "KeyCaps": "Spherically Dished",
      "Backlight": "Smart Proximity"
    },
    "ratings": {
      "average": 4.8,
      "count": 320
    }
  },
  {
    "category": "computing",
    "title": "Synology DiskStation DS923+ 4-Bay NAS",
    "brand": "Synology",
    "price": 599.99,
    "discount": 0,
    "stock": 8,
    "description": "Flexible 4-bay private cloud storage solution with AMD Ryzen R1600 dual-core CPU, PCIe 10GbE expansion, and dual M.2 NVMe SSD cache slots.",
    "image": "https://images.unsplash.com/photo-1544652478-6653e09f18a2?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "nas",
      "storage",
      "cloud",
      "backup",
      "synology"
    ],
    "attributes": {
      "Bays": "4-Bay (Expandable to 9)",
      "CPU": "AMD Ryzen R1600",
      "RAM": "4GB DDR4 ECC"
    },
    "ratings": {
      "average": 4.8,
      "count": 95
    }
  },
  {
    "category": "computing",
    "title": "Crucial T705 2TB PCIe Gen5 NVMe M.2 SSD with Heatsink",
    "brand": "Crucial",
    "price": 289.99,
    "discount": 15,
    "stock": 28,
    "description": "Blistering Gen5 transfer speeds reaching up to 14,500 MB/s read and 12,700 MB/s write for instant game loading and 8K video rendering.",
    "image": "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "ssd",
      "storage",
      "nvme",
      "gen5",
      "fast"
    ],
    "attributes": {
      "SequentialRead": "14,500 MB/s",
      "Interface": "PCIe Gen5 x4",
      "Cooling": "Aluminum Heatsink"
    },
    "ratings": {
      "average": 4.9,
      "count": 76
    }
  },
  {
    "category": "computing",
    "title": "NZXT H9 Flow Dual-Chamber Mid-Tower PC Case",
    "brand": "NZXT",
    "price": 159.99,
    "discount": 10,
    "stock": 14,
    "description": "Seamless glass panoramic view mid-tower chassis with high-airflow mesh roof and dual-chamber thermal management.",
    "image": "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "case",
      "pc-build",
      "nzxt",
      "gaming"
    ],
    "attributes": {
      "FormFactor": "Mid-Tower ATX",
      "Panels": "Tempered Glass + Mesh",
      "FansIncluded": "4x 120mm"
    },
    "ratings": {
      "average": 4.8,
      "count": 84
    }
  },
  {
    "category": "computing",
    "title": "Keychron Q1 Pro Wireless Custom Mechanical Keyboard",
    "brand": "Keychron",
    "price": 199,
    "discount": 0,
    "stock": 0,
    "description": "Full CNC aluminum 75% gasket-mount mechanical keyboard with hot-swappable switches, QMK/VIA key remapping, and Bluetooth 5.1.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/MacBook_Pro_16_%28M1_Pro%2C_2021%29_-_Wikipedia_%282%29.jpg/960px-MacBook_Pro_16_%28M1_Pro%2C_2021%29_-_Wikipedia_%282%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "keyboard",
      "custom",
      "keychron",
      "mechanical"
    ],
    "attributes": {
      "Switches": "Keychron K Pro Red",
      "Mount": "Double Gasket",
      "Frame": "6063 Aluminum"
    },
    "ratings": {
      "average": 4.9,
      "count": 198
    }
  },
  {
    "category": "audio-sound",
    "title": "Sony WH-1000XM5 Wireless Noise-Cancelling Headphones",
    "brand": "Sony",
    "price": 398,
    "discount": 18,
    "stock": 35,
    "description": "Industry-leading noise cancellation powered by two processors and 8 microphones. Precise voice pickup with AI beamforming microphones.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Sony_S_Wireless_Headphones_%2847103208%29.jpeg/960px-Sony_S_Wireless_Headphones_%2847103208%29.jpeg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "headphones",
      "anc",
      "wireless",
      "sony",
      "audio"
    ],
    "attributes": {
      "Battery": "30 Hours",
      "Codec": "LDAC, AAC, SBC",
      "Weight": "250g"
    },
    "ratings": {
      "average": 4.8,
      "count": 420
    }
  },
  {
    "category": "audio-sound",
    "title": "Sennheiser HD 660S2 Open-Back Audiophile Headphones",
    "brand": "Sennheiser",
    "price": 499.95,
    "discount": 10,
    "stock": 12,
    "description": "Audiophile reference headphones with vented magnet system, transducer dampening, and sub-bass clarity tuned for master recordings.",
    "image": "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "audiophile",
      "open-back",
      "studio",
      "sennheiser"
    ],
    "attributes": {
      "Impedance": "300 Ohms",
      "Frequency": "8 Hz - 41,500 Hz",
      "Design": "Open-Back Over-Ear"
    },
    "ratings": {
      "average": 4.9,
      "count": 96
    }
  },
  {
    "category": "audio-sound",
    "title": "Apple AirPods Pro (2nd Generation with USB-C)",
    "brand": "Apple",
    "price": 249,
    "discount": 12,
    "stock": 50,
    "description": "Powered by the Apple H2 chip delivering personalized spatial audio with dynamic head tracking and pro-level active noise cancellation.",
    "image": "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "airpods",
      "apple",
      "anc",
      "earbuds"
    ],
    "attributes": {
      "Chip": "Apple H2",
      "WaterResistance": "IP54",
      "Case": "MagSafe USB-C"
    },
    "ratings": {
      "average": 4.9,
      "count": 680
    }
  },
  {
    "category": "audio-sound",
    "title": "Bose QuietComfort Ultra Wireless Earbuds",
    "brand": "Bose",
    "price": 299,
    "discount": 10,
    "stock": 24,
    "description": "Groundbreaking immersive audio and world-class noise cancellation tuned to the unique geometry of your ear canals via CustomTune technology.",
    "image": "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "bose",
      "earbuds",
      "noise-cancelling",
      "immersive"
    ],
    "attributes": {
      "Tech": "Bose Immersive Audio",
      "Battery": "6 Hours (24 with Case)",
      "Fit": "9 Ear Tip Combos"
    },
    "ratings": {
      "average": 4.7,
      "count": 185
    }
  },
  {
    "category": "audio-sound",
    "title": "Sonos Era 300 Spatial Audio Smart Speaker",
    "brand": "Sonos",
    "price": 449,
    "discount": 5,
    "stock": 16,
    "description": "Six drivers positioned all around the speaker reflect sound from wall to wall and ceiling to ceiling for mind-bending Dolby Atmos spatial audio.",
    "image": "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "speaker",
      "sonos",
      "dolby-atmos",
      "smart-home"
    ],
    "attributes": {
      "Audio": "Dolby Atmos Spatial",
      "Connectivity": "Wi-Fi 6, Bluetooth 5.0, AirPlay 2"
    },
    "ratings": {
      "average": 4.8,
      "count": 142
    }
  },
  {
    "category": "audio-sound",
    "title": "Shure SM7B Cardioid Studio Vocal Microphone",
    "brand": "Shure",
    "price": 399,
    "discount": 0,
    "stock": 20,
    "description": "The world gold-standard dynamic microphone for professional podcasting, voiceovers, streaming, and studio broadcast recording.",
    "image": "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "microphone",
      "podcast",
      "streaming",
      "shure",
      "vocal"
    ],
    "attributes": {
      "Pattern": "Cardioid Dynamic",
      "Frequency": "50 Hz - 20,000 Hz",
      "Shield": "Electromagnetic Hum"
    },
    "ratings": {
      "average": 5,
      "count": 510
    }
  },
  {
    "category": "audio-sound",
    "title": "Focusrite Scarlett 2i2 4th Gen USB Audio Interface",
    "brand": "Focusrite",
    "price": 199.99,
    "discount": 8,
    "stock": 27,
    "description": "Ultra-low noise mic preamps, 120dB dynamic range converters, Auto Gain, Clip Safe, and harmonic Air mode for studio recordings.",
    "image": "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "audio-interface",
      "recording",
      "studio",
      "focusrite"
    ],
    "attributes": {
      "DynamicRange": "120dB Converters",
      "Inputs": "2x Combo XLR/Line",
      "AirMode": "Analogue Presence"
    },
    "ratings": {
      "average": 4.9,
      "count": 280
    }
  },
  {
    "category": "audio-sound",
    "title": "Audio-Technica ATH-M50x Professional Studio Monitor Headphones",
    "brand": "Audio-Technica",
    "price": 149,
    "discount": 15,
    "stock": 45,
    "description": "Critically acclaimed sonic performance praised by top audio engineers with 45mm large-aperture rare earth drivers.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c6/Sony-WH-1000XM3-kabellose-Bluetooth-Noise-Cancelling-Kopfhoerer.4.jpg/960px-Sony-WH-1000XM3-kabellose-Bluetooth-Noise-Cancelling-Kopfhoerer.4.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "headphones",
      "studio",
      "mixing",
      "audiophile"
    ],
    "attributes": {
      "Drivers": "45mm Neodymium",
      "Earcups": "90° Swiveling",
      "Cable": "3 Detachable Cables"
    },
    "ratings": {
      "average": 4.9,
      "count": 620
    }
  },
  {
    "category": "audio-sound",
    "title": "FiiO K7 Full Balanced Desktop DAC & Headphone Amp",
    "brand": "FiiO",
    "price": 199.99,
    "discount": 5,
    "stock": 14,
    "description": "True balanced architecture with dual AK4493SEQ DAC chips and dual THX AAA 788+ amplification modules for high-impedance headphones.",
    "image": "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "dac",
      "amp",
      "audiophile",
      "hifi",
      "balanced"
    ],
    "attributes": {
      "OutputPower": "2000mW @ 32Ω",
      "Architecture": "THX AAA 788+",
      "DAC": "Dual AK4493S"
    },
    "ratings": {
      "average": 4.8,
      "count": 88
    }
  },
  {
    "category": "audio-sound",
    "title": "Marshall Stanmore III Wireless Bluetooth Speaker",
    "brand": "Marshall",
    "price": 379.99,
    "discount": 10,
    "stock": 15,
    "description": "Legendary Marshall vintage rock aesthetics with re-engineered soundstage, angled tweeters, and Dynamic Loudness control.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/df/Sony-WH-1000XM3-kabellose-Bluetooth-Noise-Cancelling-Kopfhoerer.3.jpg/960px-Sony-WH-1000XM3-kabellose-Bluetooth-Noise-Cancelling-Kopfhoerer.3.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "speaker",
      "marshall",
      "bluetooth",
      "vintage",
      "bass"
    ],
    "attributes": {
      "Power": "80W Class D",
      "Frequency": "45-20,000Hz",
      "Bluetooth": "5.2 with LE Audio"
    },
    "ratings": {
      "average": 4.8,
      "count": 165
    }
  },
  {
    "category": "audio-sound",
    "title": "Moondrop Blessing 3 Hybrid In-Ear Monitors",
    "brand": "Moondrop",
    "price": 319.99,
    "discount": 0,
    "stock": 9,
    "description": "Audiophile 2DD + 4BA hybrid driver configuration with 3D-printed acoustic duct structure and stainless steel faceplate.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/eb/Sony-WH-1000XM3-kabellose-Bluetooth-Noise-Cancelling-Kopfhoerer.2.jpg/960px-Sony-WH-1000XM3-kabellose-Bluetooth-Noise-Cancelling-Kopfhoerer.2.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "iem",
      "audiophile",
      "in-ear",
      "moondrop"
    ],
    "attributes": {
      "Configuration": "2 Dynamic + 4 Balanced",
      "Cable": "Silver-Plated Copper",
      "Connector": "0.78mm 2-pin"
    },
    "ratings": {
      "average": 4.9,
      "count": 74
    }
  },
  {
    "category": "audio-sound",
    "title": "Rode Wireless PRO Dual-Channel Compact Wireless Mic System",
    "brand": "Rode",
    "price": 399,
    "discount": 0,
    "stock": 18,
    "description": "State-of-the-art 32-bit float onboard recording, timecode sync generator, GainAssist technology, and 260m transmission range.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/Sony-WH-1000XM3-kabellose-Bluetooth-Noise-Cancelling-Kopfhoerer.5.jpg/960px-Sony-WH-1000XM3-kabellose-Bluetooth-Noise-Cancelling-Kopfhoerer.5.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "wireless-mic",
      "creator",
      "rode",
      "audio",
      "video"
    ],
    "attributes": {
      "Recording": "32-Bit Float Onboard",
      "Range": "260m Line of Sight",
      "Included": "2x Lavalier II Mics"
    },
    "ratings": {
      "average": 4.9,
      "count": 130
    }
  },
  {
    "category": "audio-sound",
    "title": "JBL Flip 6 Waterproof Portable Bluetooth Speaker",
    "brand": "JBL",
    "price": 129.95,
    "discount": 23,
    "stock": 45,
    "description": "Bold sound for every outdoor adventure with 2-way speaker system, racetrack-shaped woofer, separate tweeter, and IP67 waterproof body.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/Sony-WH-1000XM3-kabellose-Bluetooth-Noise-Cancelling-Kopfhoerer.jpg/960px-Sony-WH-1000XM3-kabellose-Bluetooth-Noise-Cancelling-Kopfhoerer.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "speaker",
      "jbl",
      "waterproof",
      "portable"
    ],
    "attributes": {
      "Rating": "IP67 Waterproof & Dustproof",
      "Battery": "12 Hours",
      "Feature": "PartyBoost"
    },
    "ratings": {
      "average": 4.7,
      "count": 380
    }
  },
  {
    "category": "smart-home",
    "title": "Aqara Smart Video Doorbell G4 (Apple HomeKit Secure Video)",
    "brand": "Aqara",
    "price": 119.99,
    "discount": 10,
    "stock": 22,
    "description": "1080p AI facial recognition video doorbell with battery or wired power, local chimes, and full Matter compatibility.",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/21/Mopping_vacuum_cleaner_robotic.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
    "tags": [
      "smart-home",
      "doorbell",
      "security",
      "homekit"
    ],
    "attributes": {
      "Resolution": "1080p FHD 162° FOV",
      "Protocol": "Matter, HomeKit, Google, Alexa",
      "Power": "Battery or Wired"
    },
    "ratings": {
      "average": 4.6,
      "count": 95
    }
  },
  {
    "category": "smart-home",
    "title": "Philips Hue Smart Bridge & Color Ambiance Starter Kit",
    "brand": "Philips Hue",
    "price": 199.99,
    "discount": 15,
    "stock": 18,
    "description": "Automate 16 million colors with schedule routines, music sync, motion detection, and seamless Zigbee/Matter ecosystem control.",
    "image": "https://images.unsplash.com/photo-1563089145-599997674d42?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "lighting",
      "philips-hue",
      "smart-lights",
      "matter"
    ],
    "attributes": {
      "Colors": "16 Million Colors",
      "Lumens": "1100 Lumens per Bulb",
      "Connectivity": "Zigbee + Matter"
    },
    "ratings": {
      "average": 4.9,
      "count": 215
    }
  },
  {
    "category": "smart-home",
    "title": "Ecobee Smart Thermostat Premium with Air Quality Monitor",
    "brand": "Ecobee",
    "price": 249.99,
    "discount": 10,
    "stock": 14,
    "description": "Brushed zinc body smart thermostat with radar occupancy sensor, built-in air quality monitor, and Siri/Alexa voice integration.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/Robot_vacuum_cleaners_Remember_who_armed_you_%288514146370%29.png/960px-Robot_vacuum_cleaners_Remember_who_armed_you_%288514146370%29.png?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "thermostat",
      "energy",
      "smart-home",
      "ecobee"
    ],
    "attributes": {
      "Screen": "Glass Touch LCD",
      "Sensors": "Radar Occupancy + Air Quality",
      "Savings": "Up to 26% on HVAC"
    },
    "ratings": {
      "average": 4.8,
      "count": 160
    }
  },
  {
    "category": "smart-home",
    "title": "Roborock S8 Pro Ultra Robot Vacuum and Mop",
    "brand": "Roborock",
    "price": 1199.99,
    "discount": 20,
    "stock": 6,
    "description": "All-in-one docking station that self-empties, self-washes mops, self-dries with warm air, and refills water with 6000Pa extreme suction.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/Robot_Vacuum_2016_%2831606445890%29.jpg/960px-Robot_Vacuum_2016_%2831606445890%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "robot-vacuum",
      "mop",
      "smart-cleaning",
      "roborock"
    ],
    "attributes": {
      "Suction": "6000Pa HyperForce",
      "Mopping": "VibraRise 2.0 Dual Sonic",
      "Dock": "RockDock Ultra"
    },
    "ratings": {
      "average": 4.9,
      "count": 140
    }
  },
  {
    "category": "smart-home",
    "title": "Ultraloq U-Bolt Pro WiFi Smart Deadbolt with Fingerprint",
    "brand": "Ultraloq",
    "price": 179.99,
    "discount": 12,
    "stock": 25,
    "description": "6-in-1 keyless entry door lock featuring 360° capacitive fingerprint ID, anti-peep keypad, auto-unlock on approach, and remote access.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b4/Mi_Robot_Vacuum.jpeg/960px-Mi_Robot_Vacuum.jpeg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "smart-lock",
      "security",
      "fingerprint",
      "keyless"
    ],
    "attributes": {
      "Recognition": "<0.3s Fingerprint ID",
      "Weatherproof": "IP65 Rated",
      "Connectivity": "Built-in 2.4GHz WiFi"
    },
    "ratings": {
      "average": 4.7,
      "count": 110
    }
  },
  {
    "category": "smart-home",
    "title": "Nanoleaf Shapes Triangles Smarter Kit 7-Pack",
    "brand": "Nanoleaf",
    "price": 199.99,
    "discount": 10,
    "stock": 19,
    "description": "Modular ultra-thin smart LED light panels with Connect+ technology, screen mirroring, touch gestures, and rhythm music visualizer.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4f/Robot_Vacuum_-_Charging_%2850841204983%29.jpg/960px-Robot_Vacuum_-_Charging_%2850841204983%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "lighting",
      "nanoleaf",
      "decor",
      "gaming-room"
    ],
    "attributes": {
      "Lumens": "80 Lumens per Panel",
      "Features": "Touch Reactive + Music Sync",
      "Thread": "Border Router"
    },
    "ratings": {
      "average": 4.7,
      "count": 98
    }
  },
  {
    "category": "smart-home",
    "title": "Eufy Security eufyCam 3 Solar Wireless 4K 2-Camera Kit",
    "brand": "Eufy",
    "price": 499.99,
    "discount": 15,
    "stock": 12,
    "description": "4K Ultra HD cameras with integrated solar panels for perpetual power, BionicMind AI facial recognition, and zero monthly fees.",
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/cf/Somlos_S1_Robot_Vacuum_Cleaner.png?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
    "tags": [
      "security-camera",
      "solar",
      "4k",
      "wireless"
    ],
    "attributes": {
      "Resolution": "4K (3840x2160)",
      "SolarPower": "Integrated SunPower Cells",
      "Storage": "Up to 16TB Local"
    },
    "ratings": {
      "average": 4.8,
      "count": 135
    }
  },
  {
    "category": "smart-home",
    "title": "SwitchBot Curtain 3 Smart Blind Motor Rod 2",
    "brand": "SwitchBot",
    "price": 89.99,
    "discount": 0,
    "stock": 30,
    "description": "Quiet motor that retrofits in 30 seconds to automatically glide open heavy curtains with light level triggers and Matter support.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/Robot_vacuum_cleaner_concept_study_1994.jpg/960px-Robot_vacuum_cleaner_concept_study_1994.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "curtains",
      "automation",
      "switchbot",
      "matter"
    ],
    "attributes": {
      "Noise": "<25dB QuietDrift",
      "Thrust": "Pushes up to 16kg",
      "Power": "Optional Solar Panel"
    },
    "ratings": {
      "average": 4.6,
      "count": 82
    }
  },
  {
    "category": "smart-home",
    "title": "Kasa Smart Plug with Energy Monitoring 4-Pack",
    "brand": "TP-Link",
    "price": 29.99,
    "discount": 15,
    "stock": 75,
    "description": "Control home electronics from anywhere and track live wattage power consumption to reduce monthly electric bills.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/UMAX_U-Smart_Robot_Vacuum_%2850757397567%29.jpg/960px-UMAX_U-Smart_Robot_Vacuum_%2850757397567%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "smart-plug",
      "energy",
      "iot",
      "automation"
    ],
    "attributes": {
      "MaxLoad": "15A 1800W",
      "Monitoring": "Real-time kWh Tracker",
      "Voice": "Alexa + Google"
    },
    "ratings": {
      "average": 4.8,
      "count": 410
    }
  },
  {
    "category": "smart-home",
    "title": "Sonoff Zigbee 3.0 USB Dongle Plus Hub",
    "brand": "Sonoff",
    "price": 24.99,
    "discount": 0,
    "stock": 40,
    "description": "Universal Zigbee gateway coordinator based on TI CC2652P chip pre-flashed for Home Assistant and Zigbee2MQTT integration.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/Fat_cat_drawing_on_a_Bright_robot_vacuum_cleaner_in_Tuntorp%2C_Brastad.jpg/960px-Fat_cat_drawing_on_a_Bright_robot_vacuum_cleaner_in_Tuntorp%2C_Brastad.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "zigbee",
      "home-assistant",
      "coordinator",
      "diy"
    ],
    "attributes": {
      "Chip": "TI CC2652P + CP2102N",
      "OutputGain": "+20dBm",
      "Casing": "Aluminum Alloy"
    },
    "ratings": {
      "average": 4.9,
      "count": 180
    }
  },
  {
    "category": "smart-home",
    "title": "Eve Energy Smart Plug with Thread & Matter Support",
    "brand": "Eve",
    "price": 39.95,
    "discount": 0,
    "stock": 35,
    "description": "Future-proof Matter smart plug using Thread mesh protocol for zero cloud dependence and instant response times.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/88/Nest_Yale_%28cropped%29.jpg/960px-Nest_Yale_%28cropped%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "thread",
      "matter",
      "eve",
      "privacy"
    ],
    "attributes": {
      "Network": "Thread Mesh",
      "Privacy": "100% Local Processing",
      "Compatibility": "All Major Platforms"
    },
    "ratings": {
      "average": 4.7,
      "count": 65
    }
  },
  {
    "category": "smart-home",
    "title": "Meross Smart Garage Door Opener Remote with HomeKit",
    "brand": "Meross",
    "price": 49.99,
    "discount": 10,
    "stock": 28,
    "description": "Turn existing garage door opener into a smart device with open/close push notifications, voice controls, and geofence auto-open.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/aa/Yale_Smart_lock_Facial_recognition_systemA.jpg/960px-Yale_Smart_lock_Facial_recognition_systemA.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "garage",
      "homekit",
      "car",
      "automation"
    ],
    "attributes": {
      "Sensor": "High Sensitivity Magnetic",
      "Security": "AES-128 Bit",
      "Protocol": "Wi-Fi 2.4GHz"
    },
    "ratings": {
      "average": 4.6,
      "count": 89
    }
  },
  {
    "category": "smart-home",
    "title": "Shelly Plus 1PM WiFi & Bluetooth Smart Relay Switch",
    "brand": "Shelly",
    "price": 19.99,
    "discount": 0,
    "stock": 60,
    "description": "Tiny in-wall smart relay with precise power measurement for DIY smart home automation behind light switches and sockets.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/Yale_Smart_lock_Facial_recognition_system_doorB.jpg/960px-Yale_Smart_lock_Facial_recognition_system_doorB.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "shelly",
      "relay",
      "smart-switch",
      "power-meter"
    ],
    "attributes": {
      "Size": "42x38x17mm",
      "Rating": "16A 240V",
      "Processor": "ESP32 4MB Flash"
    },
    "ratings": {
      "average": 4.9,
      "count": 240
    }
  },
  {
    "category": "wearables",
    "title": "Apple Watch Ultra 2 (Titanium GPS + Cellular)",
    "brand": "Apple",
    "price": 799,
    "discount": 5,
    "stock": 18,
    "description": "Rugged 49mm titanium case with 3000-nit sapphire display, precision dual-frequency GPS, and up to 72 hours of battery in Low Power Mode.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b2/Apple_Watch_Sport.jpg/960px-Apple_Watch_Sport.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "apple-watch",
      "ultra",
      "fitness",
      "titanium"
    ],
    "attributes": {
      "Case": "49mm Aerospace Titanium",
      "Brightness": "3000 nits",
      "DiveRating": "100m Water Resistant"
    },
    "ratings": {
      "average": 4.9,
      "count": 310
    }
  },
  {
    "category": "wearables",
    "title": "Garmin Fenix 7 Pro Sapphire Solar Multi-Sport Watch",
    "brand": "Garmin",
    "price": 899.99,
    "discount": 10,
    "stock": 14,
    "description": "Ultimate multisport GPS smartwatch with solar charging lens, built-in LED flashlight, endurance scores, and topographic mapping.",
    "image": "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "garmin",
      "gps",
      "solar",
      "running",
      "triathlon"
    ],
    "attributes": {
      "Battery": "Up to 37 Days in Smartwatch Mode",
      "Flashlight": "Multi-LED White/Red",
      "Lens": "Power Sapphire"
    },
    "ratings": {
      "average": 4.9,
      "count": 185
    }
  },
  {
    "category": "wearables",
    "title": "Oura Ring Gen 3 Horizon Smart Health Tracker",
    "brand": "Oura",
    "price": 349,
    "discount": 0,
    "stock": 25,
    "description": "Sleek titanium smart ring tracking sleep stages, readiness scores, heart rate variability (HRV), and body temperature shifts.",
    "image": "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "smart-ring",
      "oura",
      "sleep",
      "biometrics"
    ],
    "attributes": {
      "Material": "Titanium with PVD Coating",
      "Sensors": "Infrared PPG + Skin Temperature",
      "WaterResistance": "100m"
    },
    "ratings": {
      "average": 4.7,
      "count": 210
    }
  },
  {
    "category": "wearables",
    "title": "Samsung Galaxy Watch 6 Classic 47mm LTE",
    "brand": "Samsung",
    "price": 429.99,
    "discount": 15,
    "stock": 20,
    "description": "Iconic rotating physical bezel, sapphire crystal screen, BIA body composition analysis, and advanced sleep coaching.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7f/Apple_Watch_Demo.jpg/960px-Apple_Watch_Demo.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "samsung",
      "galaxy-watch",
      "smartwatch",
      "android"
    ],
    "attributes": {
      "Bezel": "Physical Rotating",
      "Screen": "1.5-inch Super AMOLED",
      "Health": "ECG, BP, BIA Sensor"
    },
    "ratings": {
      "average": 4.8,
      "count": 175
    }
  },
  {
    "category": "wearables",
    "title": "Ray-Ban Meta Smart Glasses with AI Video Streaming",
    "brand": "Ray-Ban",
    "price": 299,
    "discount": 0,
    "stock": 16,
    "description": "Iconic Wayfarer frames with ultra-wide 12MP camera, open-ear audio speakers, 5-mic array, and Meta AI multimodal voice assistant.",
    "image": "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "smart-glasses",
      "meta",
      "ray-ban",
      "ai",
      "camera"
    ],
    "attributes": {
      "Camera": "12MP Ultra-Wide",
      "Audio": "Discreet Open-Ear Speakers",
      "Battery": "36 Hours with Case"
    },
    "ratings": {
      "average": 4.7,
      "count": 140
    }
  },
  {
    "category": "wearables",
    "title": "Whoop 4.0 Fitness and Recovery Band",
    "brand": "Whoop",
    "price": 239,
    "discount": 0,
    "stock": 30,
    "description": "Screenless 24/7 biometric tracker monitoring strain, recovery, sleep performance, and skin temperature with waterproof battery pack.",
    "image": "https://images.unsplash.com/photo-1510017803434-a899398421b3?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "whoop",
      "recovery",
      "fitness",
      "biometrics"
    ],
    "attributes": {
      "Screen": "Zero Distractions (No Screen)",
      "Sensors": "5 LEDs + 4 Photodiodes",
      "Battery": "Wireless On-the-Go Charging"
    },
    "ratings": {
      "average": 4.6,
      "count": 120
    }
  },
  {
    "category": "wearables",
    "title": "COROS PACE 3 Lightweight GPS Sport Watch",
    "brand": "COROS",
    "price": 229,
    "discount": 5,
    "stock": 22,
    "description": "Featherlight 30g GPS watch designed for elite marathoners and runners with optical heart rate monitor and 38-hour full GPS battery.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ec/AppleWatchAppleStore.jpg/960px-AppleWatchAppleStore.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "running",
      "marathon",
      "gps",
      "coros",
      "lightweight"
    ],
    "attributes": {
      "Weight": "30g with Nylon Band",
      "Battery": "38h Continuous GPS",
      "Display": "Always-On Memory LCD"
    },
    "ratings": {
      "average": 4.8,
      "count": 95
    }
  },
  {
    "category": "wearables",
    "title": "Withings ScanWatch 2 Medical-Grade Hybrid Smartwatch",
    "brand": "Withings",
    "price": 349.95,
    "discount": 10,
    "stock": 15,
    "description": "Classic analogue aesthetic with sapphire crystal, stainless steel case, clinical ECG, baseline body temp monitoring, and 30-day battery.",
    "image": "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "hybrid",
      "withings",
      "ecg",
      "health",
      "stylish"
    ],
    "attributes": {
      "BatteryLife": "30 Days",
      "Dial": "Analog Hands + OLED Sub-Dial",
      "Medical": "FDA Cleared ECG"
    },
    "ratings": {
      "average": 4.7,
      "count": 68
    }
  },
  {
    "category": "wearables",
    "title": "XREAL Air 2 Pro AR Glasses",
    "brand": "XREAL",
    "price": 449,
    "discount": 8,
    "stock": 9,
    "description": "Transform any USB-C device into a massive 330-inch virtual OLED theater with 120Hz refresh rate and electrochromic dimming lenses.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b0/Smartwatch-828786.jpg/960px-Smartwatch-828786.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "ar",
      "xr",
      "glasses",
      "display",
      "oled"
    ],
    "attributes": {
      "Display": "Sony Micro-OLED FHD",
      "ScreenSize": "330-inch Equivalent at 6m",
      "Weight": "75g"
    },
    "ratings": {
      "average": 4.6,
      "count": 82
    }
  },
  {
    "category": "wearables",
    "title": "Fitbit Charge 6 Fitness Tracker with Google Apps",
    "brand": "Fitbit",
    "price": 159.95,
    "discount": 20,
    "stock": 35,
    "description": "Built-in GPS, YouTube Music controls, Google Maps navigation, Google Wallet contactless payments, and 40+ exercise modes.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/AppleWatch_Series_4_Nike_40mm.jpg/960px-AppleWatch_Series_4_Nike_40mm.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "fitbit",
      "google",
      "tracker",
      "fitness"
    ],
    "attributes": {
      "Battery": "7 Days",
      "Display": "Color AMOLED",
      "Sensors": "SpO2, ECG, EDA Scan"
    },
    "ratings": {
      "average": 4.6,
      "count": 190
    }
  },
  {
    "category": "wearables",
    "title": "Polar H10 Heart Rate Sensor Chest Strap",
    "brand": "Polar",
    "price": 89.95,
    "discount": 10,
    "stock": 45,
    "description": "The gold standard in heart rate accuracy. Features dual ANT+ and Bluetooth connectivity with machine-washable pro chest strap.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c6/Apple_Watch_back_sensors.jpg/960px-Apple_Watch_back_sensors.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "heart-rate",
      "chest-strap",
      "polar",
      "accurate"
    ],
    "attributes": {
      "Accuracy": "ECG Electrocardiogram Precision",
      "Connectivity": "Dual BLE + ANT+",
      "Waterproof": "30m"
    },
    "ratings": {
      "average": 4.9,
      "count": 320
    }
  },
  {
    "category": "wearables",
    "title": "Garmin Venu 3 AMOLED GPS Smartwatch",
    "brand": "Garmin",
    "price": 449.99,
    "discount": 0,
    "stock": 18,
    "description": "Vibrant AMOLED touchscreen with built-in speaker and microphone for phone calls, sleep coaching, and wheelchair workout modes.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/Apple_Watch_Series_7%3B_January_2022_%2801%29.jpg/960px-Apple_Watch_Series_7%3B_January_2022_%2801%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "garmin",
      "smartwatch",
      "amoled",
      "health"
    ],
    "attributes": {
      "Display": "1.4-inch AMOLED",
      "Battery": "Up to 14 Days",
      "Audio": "Built-in Speaker/Mic"
    },
    "ratings": {
      "average": 4.8,
      "count": 115
    }
  },
  {
    "category": "wearables",
    "title": "Ultrahuman Ring AIR Raw Titanium Smart Ring",
    "brand": "Ultrahuman",
    "price": 349,
    "discount": 5,
    "stock": 20,
    "description": "Ultralight 2.4-gram sleep and metabolic health tracker with continuous circadian rhythm alignment and movement nudges.",
    "image": "https://upload.wikimedia.org/wikipedia/commons/1/1e/Apple_Watch-yellow.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
    "tags": [
      "smart-ring",
      "ultrahuman",
      "sleep",
      "metabolic"
    ],
    "attributes": {
      "Weight": "2.4 Grams",
      "Coating": "Tungsten Carbide",
      "Battery": "6 Days"
    },
    "ratings": {
      "average": 4.7,
      "count": 58
    }
  },
  {
    "category": "gaming",
    "title": "ASUS ROG Swift OLED 32-inch 4K 240Hz Gaming Monitor",
    "brand": "ASUS",
    "price": 1299,
    "discount": 8,
    "stock": 8,
    "description": "The pinnacle of competitive visual fidelity. 4K QD-OLED panel with 240Hz refresh rate, 0.03ms response time, and custom graphene heatsink.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/41/Gaming_consoles.JPG/960px-Gaming_consoles.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "oled",
      "4k",
      "240hz",
      "gaming",
      "rog"
    ],
    "attributes": {
      "Panel": "31.5-inch 4K QD-OLED",
      "Response": "0.03ms (GtG)",
      "RefreshRate": "240Hz"
    },
    "ratings": {
      "average": 4.9,
      "count": 85
    }
  },
  {
    "category": "gaming",
    "title": "Wooting 60HE+ Rapid Trigger Analog Keyboard",
    "brand": "Wooting",
    "price": 199.99,
    "discount": 0,
    "stock": 5,
    "description": "Hall effect magnetic switches featuring true analog input, adjustable actuation from 0.1mm to 4.0mm, and zero-latency Rapid Trigger.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Sixth_generation_era_game_controllers.jpg/960px-Sixth_generation_era_game_controllers.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "wooting",
      "rapid-trigger",
      "esports",
      "mechanical-keyboard"
    ],
    "attributes": {
      "Switches": "Lekker Hall Effect Linear",
      "Actuation": "0.1mm - 4.0mm Customizable",
      "Polling": "1000Hz True"
    },
    "ratings": {
      "average": 5,
      "count": 320
    }
  },
  {
    "category": "gaming",
    "title": "Logitech G PRO X SUPERLIGHT 2 Wireless Gaming Mouse",
    "brand": "Logitech",
    "price": 159.99,
    "discount": 10,
    "stock": 40,
    "description": "Weighing only 60 grams with LIGHTFORCE hybrid optical-mechanical switches, HERO 2 sensor with 32,000 DPI, and 4000Hz polling rate.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/PlayStation_3_Wireless_Keypad_-_Close_Up.jpg/960px-PlayStation_3_Wireless_Keypad_-_Close_Up.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "mouse",
      "esports",
      "superlight",
      "wireless"
    ],
    "attributes": {
      "Weight": "60 Grams",
      "Polling": "Up to 4000Hz",
      "Sensor": "HERO 2 32K DPI"
    },
    "ratings": {
      "average": 4.9,
      "count": 480
    }
  },
  {
    "category": "gaming",
    "title": "Sony PlayStation 5 Slim Console (Digital Edition)",
    "brand": "Sony",
    "price": 449.99,
    "discount": 0,
    "stock": 22,
    "description": "Slimmer chassis with 1TB SSD storage, ray tracing graphics, 4K 120Hz output, and Tempest 3D AudioTech.",
    "image": "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "ps5",
      "playstation",
      "console",
      "sony"
    ],
    "attributes": {
      "Storage": "1TB Custom NVMe SSD",
      "Resolution": "Up to 4K 120Hz / 8K",
      "Audio": "Tempest 3D Audio"
    },
    "ratings": {
      "average": 4.9,
      "count": 640
    }
  },
  {
    "category": "gaming",
    "title": "Xbox Elite Wireless Controller Series 2",
    "brand": "Microsoft",
    "price": 179.99,
    "discount": 15,
    "stock": 25,
    "description": "Adjustable-tension thumbsticks, wrap-around rubberized grip, shorter hair trigger locks, and interchangeable paddle paddles.",
    "image": "https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "xbox",
      "controller",
      "elite",
      "gamepad"
    ],
    "attributes": {
      "Battery": "40 Hours Rechargeable",
      "Customization": "Interchangeable Paddles",
      "Compatibility": "Xbox, PC, Mobile"
    },
    "ratings": {
      "average": 4.7,
      "count": 290
    }
  },
  {
    "category": "gaming",
    "title": "Steam Deck OLED 512GB Handheld Gaming PC",
    "brand": "Valve",
    "price": 549,
    "discount": 0,
    "stock": 14,
    "description": "7.4-inch 90Hz HDR OLED display with wide color gamut, longer battery life, Wi-Fi 6E, and full Steam library compatibility.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/GameCube-Set.jpg/960px-GameCube-Set.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "steam-deck",
      "handheld",
      "pc-gaming",
      "valve",
      "oled"
    ],
    "attributes": {
      "Screen": "7.4-inch 90Hz HDR OLED",
      "Storage": "512GB NVMe SSD",
      "Wireless": "Wi-Fi 6E"
    },
    "ratings": {
      "average": 4.9,
      "count": 410
    }
  },
  {
    "category": "gaming",
    "title": "SteelSeries Arctis Nova Pro Wireless Headset",
    "brand": "SteelSeries",
    "price": 349.99,
    "discount": 10,
    "stock": 18,
    "description": "Hi-Res audio drivers with Active Noise Cancellation, Infinity Power System with hot-swappable dual batteries, and Multi-System Connect.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/PS4-Console-wDS4.jpg/960px-PS4-Console-wDS4.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "headset",
      "steelseries",
      "wireless",
      "esports"
    ],
    "attributes": {
      "Battery": "Unlimited (Hot-Swap Dual Packs)",
      "Sound": "Spatial Audio 360°",
      "BaseStation": "OLED Dual DAC Hub"
    },
    "ratings": {
      "average": 4.8,
      "count": 175
    }
  },
  {
    "category": "gaming",
    "title": "Secretlab TITAN Evo Ergonomic Gaming Chair",
    "brand": "Secretlab",
    "price": 549,
    "discount": 5,
    "stock": 12,
    "description": "Ergonomic gaming throne with 4-way L-ADAPT lumbar support system, magnetic memory foam head pillow, and hybrid leatherette upholstery.",
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/c0/6th_Gen_Controllers.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
    "tags": [
      "chair",
      "ergonomic",
      "secretlab",
      "setup"
    ],
    "attributes": {
      "Lumens": "L-ADAPT 4-Way Lumbar",
      "Material": "NEO Hybrid Leatherette",
      "Pillow": "Magnetic Memory Foam"
    },
    "ratings": {
      "average": 4.9,
      "count": 320
    }
  },
  {
    "category": "gaming",
    "title": "Elgato Stream Deck MK.2 Studio Controller (15 LCD Keys)",
    "brand": "Elgato",
    "price": 149.99,
    "discount": 10,
    "stock": 35,
    "description": "15 customizable LCD macro keys to trigger stream scenes, control OBS audio, adjust smart lights, and launch applications with one tap.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/PS4-Console-wDS4.png/960px-PS4-Console-wDS4.png?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "stream-deck",
      "elgato",
      "streaming",
      "studio"
    ],
    "attributes": {
      "Keys": "15 Customizable LCD",
      "Faceplate": "Swappable Design",
      "Stand": "45-Degree Desktop Stand"
    },
    "ratings": {
      "average": 4.9,
      "count": 480
    }
  },
  {
    "category": "gaming",
    "title": "Artisan Hayate Otsu FX Soft Gaming Mousepad (XL)",
    "brand": "Artisan",
    "price": 64.99,
    "discount": 0,
    "stock": 16,
    "description": "Legendary Japanese artisanal cloth mousepad with uniform X-Y glide, natural rubber porous sponge base, and zero edge fraying.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/24/Sony_Playstation_2_SCPH-5001_V9_-_Portas_USB_1.1%2C_do_controle_Dualshock_2_e_do_Memory_Card_USB_1.1%2C_Dualshock_2_controller_and_Memory_Card_slot_ports_%2819290890908%29.jpg/960px-thumbnail.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "mousepad",
      "artisan",
      "esports",
      "aim"
    ],
    "attributes": {
      "Dimensions": "490 x 420 x 4mm",
      "Base": "Special Porous Sponge",
      "Surface": "Jacquard Weave"
    },
    "ratings": {
      "average": 5,
      "count": 215
    }
  },
  {
    "category": "gaming",
    "title": "Razer Viper V3 Pro Ultra-Lightweight Wireless Mouse",
    "brand": "Razer",
    "price": 159.99,
    "discount": 0,
    "stock": 25,
    "description": "54g featherweight symmetrical mouse with Gen-3 optical switches, Focus Pro 35K optical sensor, and true 8000Hz wireless polling.",
    "image": "https://upload.wikimedia.org/wikipedia/commons/d/da/Sony_Playstation_2_SCPH-5001_V9_%2819478489935%29_%28controller_port_1%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
    "tags": [
      "razer",
      "viper",
      "wireless",
      "esports"
    ],
    "attributes": {
      "Weight": "54 Grams",
      "PollingRate": "8000Hz HyperPolling",
      "Battery": "95 Hours"
    },
    "ratings": {
      "average": 4.9,
      "count": 145
    }
  },
  {
    "category": "gaming",
    "title": "BenQ ZOWIE XL2566K 360Hz Fast-TN Esports Gaming Monitor",
    "brand": "BenQ",
    "price": 599,
    "discount": 5,
    "stock": 9,
    "description": "The preferred monitor of Counter-Strike & Valorant professionals. 360Hz refresh rate combined with DyAc⁺ dynamic accuracy technology.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/11/InclusiveGameLab_Current_Console_Generation_CC-BY-SA.jpg/960px-InclusiveGameLab_Current_Console_Generation_CC-BY-SA.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "benq",
      "zowie",
      "360hz",
      "esports",
      "fps"
    ],
    "attributes": {
      "Refresh": "360Hz",
      "Tech": "DyAc⁺ Clarity",
      "Panel": "Fast-TN 24.5-inch"
    },
    "ratings": {
      "average": 4.8,
      "count": 96
    }
  },
  {
    "category": "gaming",
    "title": "Govee RGBIC LED Gaming Light Bars with Camera Sync",
    "brand": "Govee",
    "price": 89.99,
    "discount": 15,
    "stock": 30,
    "description": "Immersion PC gaming light bars syncing real-time monitor colors via ultra-fast 1080p camera tracking without software CPU overhead.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/Psp-1000.jpg/960px-Psp-1000.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "lighting",
      "rgb",
      "govee",
      "gaming-setup"
    ],
    "attributes": {
      "Tech": "Envisual Color-Match Camera",
      "Effects": "42+ Scene Modes",
      "Audio": "Music Sync"
    },
    "ratings": {
      "average": 4.7,
      "count": 180
    }
  },
  {
    "category": "cameras-optics",
    "title": "Sony Alpha a7 IV Full-Frame Mirrorless Camera (Body)",
    "brand": "Sony",
    "price": 2498,
    "discount": 8,
    "stock": 12,
    "description": "33MP full-frame Exmor R back-illuminated sensor, 4K 60p 10-bit 4:2:2 video, S-Cinetone color profile, and real-time Eye AF for creators.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a7/Sony_NEX-5.jpg/960px-Sony_NEX-5.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "camera",
      "sony",
      "full-frame",
      "4k",
      "mirrorless"
    ],
    "attributes": {
      "Sensor": "33MP BSI CMOS",
      "Video": "4K 60p 10-Bit 4:2:2",
      "Stabilization": "5.5-Stop 5-Axis IBIS"
    },
    "ratings": {
      "average": 4.9,
      "count": 240
    }
  },
  {
    "category": "cameras-optics",
    "title": "DJI Osmo Pocket 3 Creator Combo 4K/120fps Camera",
    "brand": "DJI",
    "price": 669,
    "discount": 0,
    "stock": 15,
    "description": "Powerful 1-inch CMOS pocket-sized gimbal camera with rotating 2-inch OLED touchscreen, 10-bit D-Log M color, and ActiveTrack 6.0.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/Sony_Alpha_7R_IV_body_with_Canon_MP-E_65mm_F2.8_1-5x_macro_lens_%28fully_extended%29.jpg/960px-Sony_Alpha_7R_IV_body_with_Canon_MP-E_65mm_F2.8_1-5x_macro_lens_%28fully_extended%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "dji",
      "gimbal",
      "vlog",
      "4k",
      "pocket3"
    ],
    "attributes": {
      "Sensor": "1-inch CMOS",
      "Video": "4K 120fps Slow-Mo",
      "Gimbal": "3-Axis Mechanical"
    },
    "ratings": {
      "average": 5,
      "count": 380
    }
  },
  {
    "category": "cameras-optics",
    "title": "Fujifilm X100VI Digital Camera (Silver)",
    "brand": "Fujifilm",
    "price": 1599.99,
    "discount": 0,
    "stock": 2,
    "description": "Iconic rangefinder body featuring a 40.2MP X-Trans CMOS 5 HR sensor, in-body image stabilization (IBIS), and 20 Film Simulation modes.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3d/Sony_A1_-_front_view_-_by_Henry_S%C3%B6derlund_%2850993589248%29.jpg/960px-Sony_A1_-_front_view_-_by_Henry_S%C3%B6derlund_%2850993589248%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "fujifilm",
      "x100vi",
      "street-photography",
      "film-simulation"
    ],
    "attributes": {
      "Sensor": "40.2MP X-Trans 5",
      "Lens": "Fixed 23mm F2.0",
      "IBIS": "6.0 Stops"
    },
    "ratings": {
      "average": 4.9,
      "count": 190
    }
  },
  {
    "category": "cameras-optics",
    "title": "Canon EOS R6 Mark II Mirrorless Camera Body",
    "brand": "Canon",
    "price": 2299,
    "discount": 10,
    "stock": 10,
    "description": "24.2MP full-frame CMOS sensor capable of up to 40 fps electronic shutter burst shooting, 6K oversampled 4K 60p, and Dual Pixel AF II.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7d/Sony_A7C_with_Sony_FE_28-60mm_F4-5.6_-_by_Henry_S%C3%B6derlund_%2850558516523%29.jpg/960px-Sony_A7C_with_Sony_FE_28-60mm_F4-5.6_-_by_Henry_S%C3%B6derlund_%2850558516523%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "canon",
      "eos-r6",
      "mirrorless",
      "photography"
    ],
    "attributes": {
      "Sensor": "24.2MP CMOS",
      "Burst": "40 fps Electronic",
      "IBIS": "Up to 8 Stops"
    },
    "ratings": {
      "average": 4.8,
      "count": 145
    }
  },
  {
    "category": "cameras-optics",
    "title": "Sigma 24-70mm f/2.8 DG DN II Art Lens for Sony E",
    "brand": "Sigma",
    "price": 1199,
    "discount": 5,
    "stock": 14,
    "description": "Redesigned flagship standard zoom lens offering exceptional optical sharpness, HLA high-response autofocus, and reduced weight.",
    "image": "https://images.unsplash.com/photo-1617005082133-548c4dd27f35?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "lens",
      "sigma",
      "sony-e",
      "f2.8",
      "art"
    ],
    "attributes": {
      "Aperture": "f/2.8 Constant",
      "Elements": "19 in 15 Groups",
      "Weight": "735g"
    },
    "ratings": {
      "average": 4.9,
      "count": 110
    }
  },
  {
    "category": "cameras-optics",
    "title": "DJI RS 3 Pro 3-Axis Camera Gimbal Stabilizer",
    "brand": "DJI",
    "price": 869,
    "discount": 8,
    "stock": 8,
    "description": "Extended carbon fiber axis arms, automated axis locks, 4.5kg tested payload, and LiDAR focusing system support for cinema cameras.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/Sony_A7C_with_Sony_FE_28-60mm_F4-5.6_-_by_Henry_S%C3%B6derlund_%2850558516523%2C_cropped%29.jpg/960px-Sony_A7C_with_Sony_FE_28-60mm_F4-5.6_-_by_Henry_S%C3%B6derlund_%2850558516523%2C_cropped%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "gimbal",
      "dji",
      "stabilizer",
      "video",
      "cinema"
    ],
    "attributes": {
      "Payload": "4.5kg (10 lbs)",
      "Construction": "Carbon Fiber Arms",
      "Battery": "12 Hours"
    },
    "ratings": {
      "average": 4.9,
      "count": 95
    }
  },
  {
    "category": "cameras-optics",
    "title": "GoPro HERO12 Black Action Camera",
    "brand": "GoPro",
    "price": 399.99,
    "discount": 15,
    "stock": 30,
    "description": "5.3K 60fps video, HyperSmooth 6.0 video stabilization, HDR video, Bluetooth audio connectivity, and waterproof down to 33 feet.",
    "image": "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "gopro",
      "action-cam",
      "waterproof",
      "5k"
    ],
    "attributes": {
      "Resolution": "5.3K 60fps, 4K 120fps",
      "Stabilization": "HyperSmooth 6.0",
      "Waterproof": "10m / 33ft"
    },
    "ratings": {
      "average": 4.7,
      "count": 260
    }
  },
  {
    "category": "cameras-optics",
    "title": "Aputure Amaran 200x S Bi-Color Studio LED Light",
    "brand": "Aputure",
    "price": 349,
    "discount": 10,
    "stock": 16,
    "description": "200W point-source bi-color Bowens mount LED light with ultra-high CRI 95+, 2700K-6500K CCT range, and Sidus Link app control.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Sony_%CE%B17S_III_with_Sony_FE_55mm_F1.8_ZA_-_by_Henry_S%C3%B6derlund_%2850427553021%29.jpg/960px-Sony_%CE%B17S_III_with_Sony_FE_55mm_F1.8_ZA_-_by_Henry_S%C3%B6derlund_%2850427553021%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "lighting",
      "aputure",
      "studio",
      "video"
    ],
    "attributes": {
      "Power": "200W Output",
      "CCT": "2700K - 6500K",
      "CRI": "95+ (TLCI 98+)"
    },
    "ratings": {
      "average": 4.9,
      "count": 88
    }
  },
  {
    "category": "cameras-optics",
    "title": "Insta360 X4 8K 360-Degree Action Camera",
    "brand": "Insta360",
    "price": 499.99,
    "discount": 0,
    "stock": 15,
    "description": "Shoot immersive 8K 30fps 360° video with invisible selfie stick effect, FlowState stabilization, and AI reframing in post.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/Sony_FX3_with_Sony_FE_24mm_F1.4_GM_-_by_Henry_S%C3%B6derlund_%2851061907312%29.jpg/960px-Sony_FX3_with_Sony_FE_24mm_F1.4_GM_-_by_Henry_S%C3%B6derlund_%2851061907312%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "insta360",
      "360-camera",
      "8k",
      "action"
    ],
    "attributes": {
      "Resolution": "8K 30fps / 5.7K 60fps",
      "Battery": "135 Minutes",
      "WaterResistance": "10m"
    },
    "ratings": {
      "average": 4.8,
      "count": 130
    }
  },
  {
    "category": "cameras-optics",
    "title": "Peak Design Everyday Backpack 30L (Black)",
    "brand": "Peak Design",
    "price": 299.95,
    "discount": 0,
    "stock": 22,
    "description": "Iconic weatherproof camera bag with FlexFold origami dividers, dual side access, MagLatch hardware, and dedicated 16-inch laptop sleeve.",
    "image": "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80",
    "tags": [
      "backpack",
      "peak-design",
      "camera-bag",
      "travel"
    ],
    "attributes": {
      "Capacity": "30 Liters",
      "Weatherproof": "100% Recycled 400D Nylon",
      "Laptop": "Up to 16-inch"
    },
    "ratings": {
      "average": 4.9,
      "count": 340
    }
  },
  {
    "category": "cameras-optics",
    "title": "Rode VideoMic Pro+ On-Camera Shotgun Microphone",
    "brand": "Rode",
    "price": 299,
    "discount": 10,
    "stock": 28,
    "description": "Premium broadcast on-camera shotgun mic with automatic power detection, safety channel audio recording, and digital switching controls.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/Sony_FX3_with_Sony_FE_24mm_F1.4_GM_-_by_Henry_S%C3%B6derlund_%2851061907312%2C_cropped%29.jpg/960px-Sony_FX3_with_Sony_FE_24mm_F1.4_GM_-_by_Henry_S%C3%B6derlund_%2851061907312%2C_cropped%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "microphone",
      "shotgun",
      "rode",
      "dslr"
    ],
    "attributes": {
      "Pattern": "Supercardioid",
      "Power": "LB-1 Lithium-ion or 2x AA",
      "Shockmount": "Rycote Lyre"
    },
    "ratings": {
      "average": 4.8,
      "count": 180
    }
  },
  {
    "category": "cameras-optics",
    "title": "SanDisk 256GB Extreme PRO UHS-II SDXC Memory Card",
    "brand": "SanDisk",
    "price": 89.99,
    "discount": 22,
    "stock": 60,
    "description": "V90 video speed class supporting uninterrupted 8K, 4K, and high-speed RAW continuous burst photography at up to 300 MB/s read.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Fujifilm_Finepix_F810_front.jpg/960px-Fujifilm_Finepix_F810_front.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "sd-card",
      "sandisk",
      "memory",
      "v90",
      "fast"
    ],
    "attributes": {
      "ReadSpeed": "Up to 300 MB/s",
      "WriteSpeed": "Up to 260 MB/s",
      "VideoClass": "V90"
    },
    "ratings": {
      "average": 4.9,
      "count": 410
    }
  },
  {
    "category": "cameras-optics",
    "title": "Manfrotto Befree Advanced Carbon Fiber Travel Tripod",
    "brand": "Manfrotto",
    "price": 349.95,
    "discount": 10,
    "stock": 14,
    "description": "Lightweight Italian carbon fiber travel tripod with 494 center ball head, M-lock twist leg collars, and 9kg payload capacity.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1f/Fujifilm_Finepix_S9500%2C_-16_Jul._2008_a.jpg/960px-Fujifilm_Finepix_S9500%2C_-16_Jul._2008_a.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "tripod",
      "manfrotto",
      "carbon-fiber",
      "travel"
    ],
    "attributes": {
      "Material": "100% Carbon Fiber",
      "Weight": "1.25 kg",
      "MaxLoad": "9 kg (19.8 lbs)"
    },
    "ratings": {
      "average": 4.8,
      "count": 95
    }
  },
  {
    "category": "accessories-power",
    "title": "Anker Prime 20,000mAh Power Bank (200W Output)",
    "brand": "Anker",
    "price": 129.99,
    "discount": 15,
    "stock": 35,
    "description": "High-speed 200W total output power bank with smart digital display, dual USB-C 100W ports, and ultra-compact flight-approved form factor.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/GP_PowerBank_Smart_2.jpg/960px-GP_PowerBank_Smart_2.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "powerbank",
      "anker",
      "fast-charge",
      "usb-c"
    ],
    "attributes": {
      "Capacity": "20,000mAh 72Wh",
      "MaxOutput": "200W Simultaneous",
      "Display": "Smart Color LCD"
    },
    "ratings": {
      "average": 4.9,
      "count": 320
    }
  },
  {
    "category": "accessories-power",
    "title": "Anker Prime 6-in-1 GaN Charging Station 140W",
    "brand": "Anker",
    "price": 109.99,
    "discount": 10,
    "stock": 28,
    "description": "Slimline desktop charging hub with 2 AC outlets, 2 USB-C 140W ports, and 2 USB-A ports powered by GaNPrime thermal technology.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/Power_bank.JPG/960px-Power_bank.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "charger",
      "gan",
      "anker",
      "desktop"
    ],
    "attributes": {
      "Outlets": "2 AC + 2 USB-C + 2 USB-A",
      "MaxSinglePort": "140W USB-C PD 3.1"
    },
    "ratings": {
      "average": 4.8,
      "count": 180
    }
  },
  {
    "category": "accessories-power",
    "title": "Apple MagSafe Battery Pack with Fast Wireless Charging",
    "brand": "Apple",
    "price": 99,
    "discount": 0,
    "stock": 40,
    "description": "Snaps magnetically to iPhone 12/13/14/15/16 models with intelligent iOS battery widget integration and pass-through wireless charging.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/Charging_a_smartphone_with_a_USB_power_bank.jpg/960px-Charging_a_smartphone_with_a_USB_power_bank.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "magsafe",
      "apple",
      "battery",
      "wireless"
    ],
    "attributes": {
      "Attachment": "Magnetic MagSafe",
      "Input": "Lightning / USB-C",
      "Compatibility": "iPhone 12 & Later"
    },
    "ratings": {
      "average": 4.6,
      "count": 290
    }
  },
  {
    "category": "accessories-power",
    "title": "UGREEN 100W GaN Fast Charger 4-Port Block",
    "brand": "UGREEN",
    "price": 74.99,
    "discount": 25,
    "stock": 50,
    "description": "Charge 3 laptops and 1 smartphone simultaneously with Gallium Nitride semiconductor efficiency in a compact foldable travel plug.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/A_power_bank_and_phone_charger_seller_hawking_in_Ketu%2C_Lagos%2C_Nigeria.jpg/960px-A_power_bank_and_phone_charger_seller_hawking_in_Ketu%2C_Lagos%2C_Nigeria.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "charger",
      "ugreen",
      "gan",
      "travel"
    ],
    "attributes": {
      "Ports": "3x USB-C + 1x USB-A",
      "Power": "100W Max",
      "Tech": "Navitas GaN Fast"
    },
    "ratings": {
      "average": 4.8,
      "count": 360
    }
  },
  {
    "category": "accessories-power",
    "title": "Belkin BoostCharge Pro 3-in-1 Wireless Charging Stand with MagSafe",
    "brand": "Belkin",
    "price": 149.99,
    "discount": 10,
    "stock": 20,
    "description": "Premium stainless steel stand delivering 15W MagSafe fast charging for iPhone, fast charge for Apple Watch, and wireless tray for AirPods.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9e/Lightning_power_bank_%28with_pull_out_charger_cables%29.jpg/960px-Lightning_power_bank_%28with_pull_out_charger_cables%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "wireless-charging",
      "belkin",
      "magsafe",
      "stand"
    ],
    "attributes": {
      "Output": "15W MagSafe + 5W Watch + 5W AirPods",
      "Material": "Chrome Steel & Soft Touch"
    },
    "ratings": {
      "average": 4.9,
      "count": 210
    }
  },
  {
    "category": "accessories-power",
    "title": "EcoFlow RIVER 2 Pro Portable Power Station 768Wh",
    "brand": "EcoFlow",
    "price": 599,
    "discount": 18,
    "stock": 7,
    "description": "Recharges from 0 to 100% in just 70 minutes. LiFePO4 battery chemistry with 3000+ lifecycles, 800W continuous output, and solar input.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/SoundPeats_TrueBuds_-_charger_-_board_-_ETA_Solution_ETA9640-9441.jpg/960px-SoundPeats_TrueBuds_-_charger_-_board_-_ETA_Solution_ETA9640-9441.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "power-station",
      "camping",
      "solar",
      "ecoflow",
      "emergency"
    ],
    "attributes": {
      "Capacity": "768Wh LiFePO4",
      "Output": "800W (X-Boost 1600W)",
      "ChargeTime": "70 Minutes AC"
    },
    "ratings": {
      "average": 4.9,
      "count": 140
    }
  },
  {
    "category": "accessories-power",
    "title": "Nomad Base One Max MagSafe 3-in-1 Solid Metal Charger",
    "brand": "Nomad",
    "price": 169.95,
    "discount": 0,
    "stock": 15,
    "description": "Weighing two solid pounds of CNC machined zinc alloy and tempered glass, stays grounded when picking up your phone.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/Zano_smart_bench_and_USB_charger_with_solar_panels_in_a_Warsaw_park_in_autumn.jpg/960px-Zano_smart_bench_and_USB_charger_with_solar_panels_in_a_Warsaw_park_in_autumn.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "nomad",
      "magsafe",
      "luxury",
      "charger"
    ],
    "attributes": {
      "Weight": "900g Solid Zinc Chassis",
      "Surface": "Tempered Glass Panel",
      "Speed": "15W Official MagSafe"
    },
    "ratings": {
      "average": 4.8,
      "count": 75
    }
  },
  {
    "category": "accessories-power",
    "title": "Orbitkey Nest Portable Desk Organizer with Wireless Charger",
    "brand": "Orbitkey",
    "price": 109,
    "discount": 10,
    "stock": 24,
    "description": "Customizable leather storage container for cables, adapters, and cards with embedded 10W wireless charging lid.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/25/TUNEWEAR-ALMIGHTY-DOCK-nano1_03.jpg/960px-TUNEWEAR-ALMIGHTY-DOCK-nano1_03.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "organizer",
      "edc",
      "desk",
      "orbitkey"
    ],
    "attributes": {
      "Material": "Genuine Leather + Polycarbonate",
      "Lid": "10W Qi Wireless Pad",
      "Dividers": "Movable Velcro"
    },
    "ratings": {
      "average": 4.7,
      "count": 88
    }
  },
  {
    "category": "accessories-power",
    "title": "Cable Matters 40Gbps Thunderbolt 4 Certified Cable 2m",
    "brand": "Cable Matters",
    "price": 49.99,
    "discount": 15,
    "stock": 80,
    "description": "Intel-certified 2-meter Thunderbolt 4 active cable delivering 100W Power Delivery and dual 4K / single 8K video bandwidth.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/TUNEWEAR-ALMIGHTY-DOCK-nano1_01.jpg/960px-TUNEWEAR-ALMIGHTY-DOCK-nano1_01.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "thunderbolt4",
      "cable",
      "usb-c",
      "40gbps"
    ],
    "attributes": {
      "Bandwidth": "40Gbps",
      "Power": "100W (20V/5A)",
      "Length": "2.0 Meters (6.6 ft)"
    },
    "ratings": {
      "average": 4.9,
      "count": 290
    }
  },
  {
    "category": "accessories-power",
    "title": "Shargeek Storm 2 100W Transparent Cyberpunk Power Bank",
    "brand": "Shargeek",
    "price": 229,
    "discount": 10,
    "stock": 10,
    "description": "Futuristic transparent IPS smart screen battery pack showing real-time voltage, current, temps, and DC adjustable output port.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/TUNEWEAR-ALMIGHTY-DOCK-nano1_02.jpg/960px-TUNEWEAR-ALMIGHTY-DOCK-nano1_02.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "shargeek",
      "cyberpunk",
      "powerbank",
      "transparent"
    ],
    "attributes": {
      "Capacity": "25,600mAh",
      "Screen": "1.14-inch IPS Display",
      "Output": "100W USB-C + Variable DC"
    },
    "ratings": {
      "average": 4.8,
      "count": 110
    }
  },
  {
    "category": "accessories-power",
    "title": "Twelve South Curve Flex Ergonomic Stand for MacBook",
    "brand": "Twelve South",
    "price": 79.99,
    "discount": 5,
    "stock": 35,
    "description": "Foldable aluminum laptop riser elevating screens up to 22 inches to align with external monitors and webcams.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/Wireless_Charging_Pad.jpg/960px-Wireless_Charging_Pad.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "stand",
      "laptop-riser",
      "ergonomic",
      "macbook"
    ],
    "attributes": {
      "Elevation": "Up to 22 Inches",
      "Folded": "Ultra-Compact Flat",
      "Material": "Solid Aluminum"
    },
    "ratings": {
      "average": 4.8,
      "count": 140
    }
  },
  {
    "category": "accessories-power",
    "title": "Satechi Aluminum Stand & Hub for Mac Studio & Mac Mini",
    "brand": "Satechi",
    "price": 99.99,
    "discount": 0,
    "stock": 25,
    "description": "Front-facing port expansion base matching Apple silver aluminum with integrated M.2 SATA/NVMe SSD enclosure underneath.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/Wireless_Charging_Pad_2018.jpg/960px-Wireless_Charging_Pad_2018.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "satechi",
      "mac-mini",
      "mac-studio",
      "hub",
      "ssd"
    ],
    "attributes": {
      "Ports": "USB-C, 3x USB-A, SD/MicroSD, Audio",
      "Enclosure": "M.2 NVMe Slot"
    },
    "ratings": {
      "average": 4.7,
      "count": 165
    }
  },
  {
    "category": "accessories-power",
    "title": "Baseus Blade 100W Ultra-Thin Laptop Power Bank",
    "brand": "Baseus",
    "price": 89.99,
    "discount": 20,
    "stock": 30,
    "description": "Impossibly slim 0.7-inch rectangular design that slides cleanly into laptop sleeves next to your computer with 100W dual-port output.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0f/CMS_Electracom_wrieless_charge.png/960px-CMS_Electracom_wrieless_charge.png?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "powerbank",
      "slim",
      "100w",
      "baseus"
    ],
    "attributes": {
      "Thickness": "18mm (0.7-inch)",
      "Capacity": "20,000mAh",
      "Power": "100W PD 3.0"
    },
    "ratings": {
      "average": 4.7,
      "count": 215
    }
  },
  {
    "category": "electronics",
    "title": "BeagleBone AI-64 Single-Board Robotics Computer",
    "brand": "BeagleBoard",
    "price": 195,
    "discount": 10,
    "stock": 16,
    "description": "Open-source 64-bit dual-core Arm Cortex-A72 board with 8 TOPS deep learning acceleration, dual PCIe, and industrial robotics interfaces.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e6/Arduino_Micro.jpg/960px-Arduino_Micro.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "robotics",
      "ai",
      "linux",
      "embedded"
    ],
    "attributes": {
      "SoC": "TI TDA4VM Dual A72",
      "AI": "8 TOPS C7x DSP",
      "RAM": "4GB LPDDR4"
    },
    "ratings": {
      "average": 4.7,
      "count": 44
    }
  },
  {
    "category": "electronics",
    "title": "Pinecil V2 Smart Mini Portable Soldering Iron",
    "brand": "PINE64",
    "price": 39.99,
    "discount": 0,
    "stock": 42,
    "description": "RISC-V smart soldering iron powered via USB-C PD or DC barrel jack with 6-second heat-up and BLE temperature telemetry.",
    "image": "https://upload.wikimedia.org/wikipedia/commons/1/1c/Arduino-uno.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
    "tags": [
      "soldering",
      "usb-c",
      "portable",
      "maker"
    ],
    "attributes": {
      "Power": "Up to 88W USB-C PD",
      "TempRange": "100°C - 400°C",
      "MCU": "RISC-V BL706"
    },
    "ratings": {
      "average": 4.9,
      "count": 215
    }
  },
  {
    "category": "computing",
    "title": "Framework Laptop 13 Modular DIY Edition (Ryzen 7)",
    "brand": "Framework",
    "price": 1149,
    "discount": 5,
    "stock": 12,
    "description": "Fully repairable and upgradeable 13.5-inch 2.8K 120Hz laptop with swappable Expansion Cards and AMD Ryzen 7 7840U processor.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/MacBook_Pro_16_%28M1_Pro%2C_2021%29_-_Wikipedia.jpg/960px-MacBook_Pro_16_%28M1_Pro%2C_2021%29_-_Wikipedia.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "modular",
      "laptop",
      "repairable",
      "amd"
    ],
    "attributes": {
      "Display": "13.5-inch 2880x1920 120Hz",
      "CPU": "AMD Ryzen 7 7840U",
      "Ports": "4x Modular Expansion Slots"
    },
    "ratings": {
      "average": 4.9,
      "count": 162
    }
  },
  {
    "category": "computing",
    "title": "Minisforum UM790 Pro Mini AI Workstation PC",
    "brand": "Minisforum",
    "price": 629,
    "discount": 12,
    "stock": 17,
    "description": "Pocket-sized desktop powerhouse packing Ryzen 9 7940HS, Radeon 780M graphics, 32GB DDR5, and dual USB4 40Gbps ports.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/MacBook_Pro_2019_13_inch.jpg/960px-MacBook_Pro_2019_13_inch.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "mini-pc",
      "workstation",
      "ryzen",
      "compact"
    ],
    "attributes": {
      "CPU": "Ryzen 9 7940HS 8-Core",
      "RAM": "32GB DDR5-5600",
      "Storage": "1TB PCIe 4.0 NVMe"
    },
    "ratings": {
      "average": 4.8,
      "count": 94
    }
  },
  {
    "category": "audio-sound",
    "title": "Bang & Olufsen Beosound A1 (2nd Gen) Waterproof Speaker",
    "brand": "Bang & Olufsen",
    "price": 279,
    "discount": 10,
    "stock": 21,
    "description": "Pearl-blasted aluminum portable speaker delivering 360-degree True360 sound, Alexa voice support, and IP67 dust and water protection.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/2023_S%C5%82uchawki_Sony_WI-XB400_%283%29.jpg/960px-2023_S%C5%82uchawki_Sony_WI-XB400_%283%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "speaker",
      "luxury",
      "waterproof",
      "bluetooth"
    ],
    "attributes": {
      "Battery": "Up to 18 Hours",
      "Rating": "IP67 Waterproof",
      "Codec": "aptX Adaptive"
    },
    "ratings": {
      "average": 4.8,
      "count": 148
    }
  },
  {
    "category": "audio-sound",
    "title": "Teenage Engineering TP-7 Portable Field Recorder",
    "brand": "Teenage Engineering",
    "price": 1499,
    "discount": 0,
    "stock": 5,
    "description": "Precision anodized aluminum field recorder with motorized tactile tape reel, 128GB internal storage, and 24-bit/96kHz 3-channel audio.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/2023_S%C5%82uchawki_Sony_WI-XB400_%282%29.jpg/960px-2023_S%C5%82uchawki_Sony_WI-XB400_%282%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "recorder",
      "studio",
      "field-audio",
      "creator"
    ],
    "attributes": {
      "Storage": "128GB Internal",
      "Resolution": "24-bit / 96kHz",
      "Battery": "7 Hours USB-C"
    },
    "ratings": {
      "average": 4.9,
      "count": 52
    }
  },
  {
    "category": "smart-home",
    "title": "Dyson Purifier Big+Quiet Formaldehyde Air Purifier",
    "brand": "Dyson",
    "price": 999.99,
    "discount": 10,
    "stock": 8,
    "description": "Cone aerodynamics project purified air over 32 feet at whisper-quiet 56dBA while capturing 99.97% of ultrafine particles and VOCs.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/Yale_Smart_lock_Facial_recognition_system_KyraD.jpg/960px-Yale_Smart_lock_Facial_recognition_system_KyraD.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "air-purifier",
      "dyson",
      "smart-home",
      "hepa"
    ],
    "attributes": {
      "Coverage": "Up to 1076 sq ft",
      "Filtration": "HEPA H13 + Catalytic",
      "Noise": "56 dBA Max"
    },
    "ratings": {
      "average": 4.8,
      "count": 74
    }
  },
  {
    "category": "smart-home",
    "title": "Lutron Caseta Smart Dimmer Switch Starter Kit",
    "brand": "Lutron",
    "price": 109.95,
    "discount": 8,
    "stock": 34,
    "description": "Ultra-reliable Clear Connect RF smart wall dimmer kit with Pico remote and Smart Hub compatible with HomeKit, Alexa, and Google.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/71/Yale_Smart_lock_Facial_recognition_system_door_lockC.jpg/960px-Yale_Smart_lock_Facial_recognition_system_door_lockC.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "dimmer",
      "lutron",
      "lighting",
      "switch"
    ],
    "attributes": {
      "Protocol": "Clear Connect RF",
      "Compatibility": "Apple Home, Alexa, Google",
      "MaxLoad": "150W LED / 600W Inc"
    },
    "ratings": {
      "average": 4.9,
      "count": 312
    }
  },
  {
    "category": "wearables",
    "title": "Google Pixel Watch 3 (45mm LTE Smartwatch)",
    "brand": "Google",
    "price": 449.99,
    "discount": 10,
    "stock": 22,
    "description": "Actua 2000-nit domed AMOLED display powered by Wear OS 5, Fitbit readiness tracking, loss-of-pulse detection, and UWB watch unlock.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c4/Apple_smartwatch.png/960px-Apple_smartwatch.png?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "pixel-watch",
      "google",
      "wear-os",
      "fitness"
    ],
    "attributes": {
      "Display": "45mm Actua AMOLED 2000 nits",
      "OS": "Wear OS 5",
      "Connectivity": "LTE + UWB + BLE 5.3"
    },
    "ratings": {
      "average": 4.8,
      "count": 129
    }
  },
  {
    "category": "wearables",
    "title": "Suunto Race Titanium GPS Performance Watch",
    "brand": "Suunto",
    "price": 549,
    "discount": 12,
    "stock": 11,
    "description": "High-definition AMOLED sports watch with digital crown, offline global trail maps, HRV recovery insights, and 40h dual-band GPS.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/14/Apple_Smartwatch_Switched_Off_%2836013570584%29.jpg/960px-Apple_Smartwatch_Switched_Off_%2836013570584%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "suunto",
      "trail",
      "gps",
      "titanium"
    ],
    "attributes": {
      "Bezel": "Grade 5 Titanium",
      "Display": "1.43-inch Sapphire AMOLED",
      "WaterResistance": "100m"
    },
    "ratings": {
      "average": 4.8,
      "count": 67
    }
  },
  {
    "category": "gaming",
    "title": "ASUS ROG Ally X 1TB Handheld Gaming Console",
    "brand": "ASUS",
    "price": 799.99,
    "discount": 5,
    "stock": 15,
    "description": "Upgraded Windows handheld featuring 24GB LPDDR5X RAM, 80Wh battery, Ryzen Z1 Extreme processor, and 120Hz VRR 1080p display.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8f/Game-Boy-Original.jpg/960px-Game-Boy-Original.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "handheld",
      "rog-ally",
      "pc-gaming",
      "120hz"
    ],
    "attributes": {
      "RAM": "24GB LPDDR5X-7500",
      "Battery": "80Wh Extended",
      "Storage": "1TB M.2 2280 SSD"
    },
    "ratings": {
      "average": 4.9,
      "count": 194
    }
  },
  {
    "category": "gaming",
    "title": "8BitDo Ultimate 2.4G Wireless Hall Effect Controller",
    "brand": "8BitDo",
    "price": 59.99,
    "discount": 10,
    "stock": 46,
    "description": "Pro controller with zero-drift Hall Effect joysticks, matching magnetic charging dock, back paddle buttons, and 2.4G + Bluetooth.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/Game-Gear-Handheld.jpg/960px-Game-Gear-Handheld.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "controller",
      "hall-effect",
      "8bitdo",
      "wireless"
    ],
    "attributes": {
      "Joysticks": "Hall Effect Zero-Drift",
      "Dock": "Charging Dock Included",
      "Battery": "15 Hours"
    },
    "ratings": {
      "average": 4.9,
      "count": 356
    }
  },
  {
    "category": "cameras-optics",
    "title": "Leica Q3 Full-Frame Compact Camera (28mm f/1.7)",
    "brand": "Leica",
    "price": 5995,
    "discount": 0,
    "stock": 3,
    "description": "60MP Triple Resolution BSI CMOS sensor paired with a razor-sharp Summilux 28mm f/1.7 ASPH lens and 8K ProRes video recording.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Fujifilm_Finepix_S2_Pro_3657.jpg/960px-Fujifilm_Finepix_S2_Pro_3657.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "leica",
      "full-frame",
      "luxury",
      "28mm"
    ],
    "attributes": {
      "Sensor": "60MP BSI CMOS",
      "Lens": "Summilux 28mm f/1.7 ASPH",
      "Video": "8K / 4K 60fps"
    },
    "ratings": {
      "average": 5,
      "count": 47
    }
  },
  {
    "category": "cameras-optics",
    "title": "DJI Mini 4 Pro Fly More Combo 4K HDR Drone",
    "brand": "DJI",
    "price": 1099,
    "discount": 8,
    "stock": 13,
    "description": "Sub-249g foldable camera drone with omnidirectional obstacle sensing, true vertical 4K/60fps HDR shooting, and 20km O4 transmission.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e6/Fujifilm_Finepix_F30.JPG/960px-Fujifilm_Finepix_F30.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "drone",
      "dji",
      "4k",
      "aerial"
    ],
    "attributes": {
      "Weight": "< 249g",
      "FlightTime": "34 Mins per Battery",
      "Transmission": "20km O4 FHD"
    },
    "ratings": {
      "average": 4.9,
      "count": 278
    }
  },
  {
    "category": "accessories-power",
    "title": "Anker Solix C300 DC Portable Outdoor Power Bank 288Wh",
    "brand": "Anker",
    "price": 199.99,
    "discount": 15,
    "stock": 19,
    "description": "288Wh LiFePO4 camp-ready DC power hub with 300W total output, pop-up ambient lantern, 140W two-way USB-C, and solar recharge.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/84/Wireless_charging_pad_on_CR400BF-C-5145_%2820191230111849%29.jpg/960px-Wireless_charging_pad_on_CR400BF-C-5145_%2820191230111849%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "power-station",
      "anker",
      "camping",
      "usb-c"
    ],
    "attributes": {
      "Capacity": "288Wh (90,000mAh)",
      "Output": "300W Total DC",
      "Ports": "4x USB-C + 2x USB-A"
    },
    "ratings": {
      "average": 4.8,
      "count": 112
    }
  },
  {
    "category": "accessories-power",
    "title": "Twelve South Butterfly 2-in-1 Travel MagSafe Charger",
    "brand": "Twelve South",
    "price": 129.99,
    "discount": 10,
    "stock": 27,
    "description": "World smallest 2-in-1 Qi2 MagSafe & Apple Watch fast charger folding into an anodized aluminum puck no bigger than an AirPods case.",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Reviewed_Chat_pad_with_play_and_charge_for_Xbox_One.jpg/960px-Reviewed_Chat_pad_with_play_and_charge_for_Xbox_One.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "tags": [
      "magsafe",
      "travel",
      "qi2",
      "charger"
    ],
    "attributes": {
      "Standard": "15W MagSafe + Watch Fast Charge",
      "Shell": "Anodized Aluminum",
      "Adapter": "30W Intl Plugs Included"
    },
    "ratings": {
      "average": 4.8,
      "count": 95
    }
  }
];

export async function seedCatalog() {
  // 1. Seed Categories
  logger.info('Seeding categories...');
  const categoryMap = {};
  for (const cat of categoryData) {
    const existing = await Category.findOneAndUpdate(
      { slug: cat.slug },
      cat,
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    categoryMap[cat.slug] = existing._id;
  }
  logger.info(`✓ Seeded ${Object.keys(categoryMap).length} categories.`);

  // 2. Seed Vendors & Profiles
  logger.info('Seeding vendors...');
  const vendorMap = {};
  const approvedVendorIds = [];

  for (const v of vendorData) {
    let user = await User.findOne({ email: v.email });
    if (!user) {
      user = await User.create({
        name: v.name,
        email: v.email,
        password: v.password,
        role: 'vendor',
        status: v.userStatus,
      });
    }

    const profile = await VendorProfile.findOneAndUpdate(
      { user: user._id },
      {
        user: user._id,
        storeName: v.storeName,
        slug: v.slug,
        description: v.description,
        logo: v.logo,
        banner: v.banner,
        status: v.status,
        contactEmail: v.email,
        rating: v.rating,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    vendorMap[v.slug] = { user, profile };
    if (v.status === 'approved') {
      approvedVendorIds.push({ userId: user._id, profileId: profile._id });
    }
  }
  logger.info(`✓ Seeded 5 vendors (4 approved, 1 pending review).`);

  // 3. Seed Products (120 items)
  logger.info('Seeding 100+ realistic products...');
  await Product.deleteMany({}); // Fresh product catalog for predictable state

  const productsToInsert = [];
  let vendorIndex = 0;

  for (let i = 0; i < rawProductTemplates.length; i++) {
    const tmpl = rawProductTemplates[i];
    const categoryId = categoryMap[tmpl.category];

    // Distribute across the 4 approved vendors
    const assignedVendor = approvedVendorIds[vendorIndex % approvedVendorIds.length];
    vendorIndex++;

    const isFeatured = i % 8 === 0;
    const discount = tmpl.discount || 0;
    const finalPrice = Math.round(tmpl.price * (1 - discount / 100) * 100) / 100;
    const slug =
      tmpl.title
        .toLowerCase()
        .replace(/[\s\W-]+/g, '-')
        .replace(/^-+|-+$/g, '') +
      '-' +
      (i + 1);

    productsToInsert.push({
      title: tmpl.title,
      slug,
      description: tmpl.description,
      price: tmpl.price,
      discount,
      finalPrice,
      images: [
        { url: tmpl.image, isPrimary: true },
        { url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80', isPrimary: false },
      ],
      category: categoryId,
      tags: tmpl.tags || [],
      brand: tmpl.brand,
      attributes: tmpl.attributes || {},
      stock: tmpl.stock !== undefined ? tmpl.stock : 25,
      lowStockThreshold: 5,
      vendor: assignedVendor.userId,
      vendorProfile: assignedVendor.profileId,
      status: 'active',
      ratings: tmpl.ratings || { average: 4.8, count: 50 },
      isFeatured,
    });
  }

  const inserted = await Product.insertMany(productsToInsert);
  logger.info(`✓ Successfully seeded ${inserted.length} high-fidelity products across 8 categories.`);
}

async function seedDatabase() {
  try {
    logger.info(`Connecting to MongoDB: ${config.mongo.uri}`);
    await mongoose.connect(config.mongo.uri, { dbName: 'gencart' });
    await seedCatalog();
    logger.info('Database seeding completed successfully!');
  } catch (error) {
    logger.error('Database seeding failed:', error);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  seedDatabase();
}
