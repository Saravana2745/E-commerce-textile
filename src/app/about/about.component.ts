import { Component, AfterViewInit, OnDestroy, HostListener } from '@angular/core';

@Component({
  selector: 'app-about',
  templateUrl: './about.component.html',
  styleUrls: ['./about.component.css']
})
export class AboutComponent implements AfterViewInit, OnDestroy {
  private renderer!: any;
  private camera!: any;
  private scene!: any;
  private bee: any;
  private mixer: any;
  private animationId: any;
  arrPositionModel = [
    {
      id: 'banner',
      position: { x: 1, y:-3, z: 1 },
      rotation: { x: 0, y: 5, z: 0 }
    },
    {
      id: 'intro',
      position: { x: -4, y: -1, z: -2 },
      rotation: { x: 0.5, y: 3, z: 0 }
    },
    {
      id: 'description',
      position: { x: 8, y: 3, z: -2 },
      rotation: { x: 2, y: -2, z: 0 }
    },

  ];

  isSmallScreen = false;
  selectedSection = this.arrPositionModel[0].id;

  ngOnInit() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.checkScreen();
  }

  @HostListener('window:resize')
  checkScreen() {
    this.isSmallScreen = window.innerWidth < 700;
  }

  async ngAfterViewInit() {
    const THREE = await import('three');
    const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
    const { gsap } = await import('gsap');

    const container = document.getElementById('container3D');
    let width = window.innerWidth;
    let height = window.innerHeight;
    if (container) {
      width = container.offsetWidth;
      height = container.offsetHeight;
    }

    this.camera = new THREE.PerspectiveCamera(
      width < 700 ? 60 : 45,
      width / height,
      0.1,
      1000
    );
    this.camera.position.set(0, 0, 13);

    this.scene = new THREE.Scene();

    this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    this.renderer.setSize(width, height);

    if (container) {
      container.innerHTML = '';
      container.appendChild(this.renderer.domElement);
    }
    

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.3);
    this.scene.add(ambientLight);

    const topLight = new THREE.DirectionalLight(0xffffff, 1);
    topLight.position.set(500, 500, 500);
    this.scene.add(topLight);

    const loader = new GLTFLoader();
    loader.load(
      '/butterfly.glb',
      (gltf: any) => {
        this.bee = gltf.scene;
        this.bee.scale.set(2, 2, 2);
        this.scene.add(this.bee);

        this.mixer = new THREE.AnimationMixer(this.bee);
        if (gltf.animations && gltf.animations.length > 0) {
          this.mixer.clipAction(gltf.animations[0]).play();
        }
        this.modelMove(gsap);
      },
      undefined,
      (error: any) => {
        console.error('Error loading model:', error);
      }
    );

    const animate = () => {
      this.animationId = requestAnimationFrame(animate);
      this.renderer.render(this.scene, this.camera);
      if (this.mixer) this.mixer.update(0.02);
    };
    animate();

    window.addEventListener('scroll', this.handleScroll);
    window.addEventListener('resize', this.handleResize);
  }

  handleScroll = () => {
  if (this.bee) {
    if (this.isSmallScreen) {
      // Find the current section in view and update selectedSection
      const sections = document.querySelectorAll('.section');
      let currentSection: string | undefined;
      sections.forEach((section: any) => {
        const rect = section.getBoundingClientRect();
        if (rect.top <= window.innerHeight / 3) {
          currentSection = section.id;
        }
      });
      if (currentSection && this.selectedSection !== currentSection) {
        this.selectedSection = currentSection;
        this.modelMove(null);
      }
    } else {
      import('gsap').then(({ gsap }) => this.modelMove(gsap));
    }
  }
};

  handleResize = () => {
    const container = document.getElementById('container3D');
    let width = window.innerWidth;
    let height = window.innerHeight;
    if (container) {
      width = container.offsetWidth;
      height = container.offsetHeight;
    }
    this.renderer.setSize(width, height);
    this.camera.fov = width < 700 ? 60 : 45;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.checkScreen();
  };

  modelMove(gsap: any) {
   let position_active = 0;
  let arr = this.arrPositionModel;
  if (this.isSmallScreen) {
    // Use mobile-specific positions if you want
    arr = [
      { id: 'banner', position: { x: 0, y: -1, z: 2 }, rotation: { x: 0, y: 5, z: 0 } },
      { id: 'intro', position: { x: -2, y: 0, z: 1 }, rotation: { x: 0.5, y: 3, z: 0 } },
      { id: 'description', position: { x: 2, y: 1, z: 1 }, rotation: { x: 2, y: -2, z: 0 } }
    ];
    position_active = arr.findIndex(val => val.id === this.selectedSection);
    } else {
      const sections = document.querySelectorAll('.section');
      let currentSection: string | undefined;
      sections.forEach((section: any) => {
        const rect = section.getBoundingClientRect();
        if (rect.top <= window.innerHeight / 3) {
          currentSection = section.id;
        }
      });
      position_active = this.arrPositionModel.findIndex(val => val.id === currentSection);
    }
    if (position_active >= 0 && this.bee) {
  const new_coordinates = arr[position_active]; // <-- use arr, not this.arrPositionModel
  import('gsap').then(({ gsap }) => {
    gsap.to(this.bee.position, {
      x: new_coordinates.position.x,
      y: new_coordinates.position.y,
      z: new_coordinates.position.z,
      duration: 1.5,
      ease: 'power1.out'
    });
    gsap.to(this.bee.rotation, {
      x: new_coordinates.rotation.x,
      y: new_coordinates.rotation.y,
      z: new_coordinates.rotation.z,
      duration: 1.5,
      ease: 'power1.out'
    });
  });
}
  }

  onBeeLocationChange() {
    this.modelMove(null);
  }

  ngOnDestroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    if (this.renderer && this.renderer.domElement && this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
    window.removeEventListener('scroll', this.handleScroll);
    window.removeEventListener('resize', this.handleResize);
  }
}