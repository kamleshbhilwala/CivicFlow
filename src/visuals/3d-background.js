import * as THREE from 'three';

export function init3DBackground() {
    // Check if prefers-reduced-motion is enabled
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) return;

    // Scene Setup
    const scene = new THREE.Scene();
    // Set a subtle fog to blend objects into the background
    scene.fog = new THREE.FogExp2(0xffffff, 0.002);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 30;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Cap pixel ratio for performance
    renderer.domElement.style.position = 'fixed';
    renderer.domElement.style.top = '0';
    renderer.domElement.style.left = '0';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.zIndex = '-1';
    renderer.domElement.style.pointerEvents = 'none'; // Allow clicks to pass through
    document.body.prepend(renderer.domElement);

    // Colors: Pastel Pink (#FFB6D9), Purple (#E0BBE4), Light Blue (#A2D5F2)
    const colors = [0xFFB6D9, 0xE0BBE4, 0xA2D5F2];

    // Geometry Group
    const geometryGroup = new THREE.Group();
    scene.add(geometryGroup);

    // Create Floating Shapes
    const shapes = [];
    const sphereGeo = new THREE.IcosahedronGeometry(1, 1);
    const torusGeo = new THREE.TorusGeometry(1, 0.4, 16, 100);

    // Material for the glass/pastel look
    const materialParams = {
        roughness: 0.4,
        metalness: 0.1,
        flatShading: true,
    };

    for (let i = 0; i < 40; i++) {
        const isSphere = Math.random() > 0.5;
        const geometry = isSphere ? sphereGeo : torusGeo;
        const material = new THREE.MeshStandardMaterial({
            color: colors[Math.floor(Math.random() * colors.length)],
            ...materialParams
        });

        const mesh = new THREE.Mesh(geometry, material);

        // Spread them out
        mesh.position.x = (Math.random() - 0.5) * 60;
        mesh.position.y = (Math.random() - 0.5) * 60;
        mesh.position.z = (Math.random() - 0.5) * 30;

        // Random rotation
        mesh.rotation.x = Math.random() * Math.PI;
        mesh.rotation.y = Math.random() * Math.PI;

        // Random scale
        const scale = Math.random() * 2 + 0.5;
        mesh.scale.set(scale, scale, scale);

        // Initial random velocity for idle animation
        mesh.userData = {
            rotSpeedX: (Math.random() - 0.5) * 0.005,
            rotSpeedY: (Math.random() - 0.5) * 0.005,
            floatSpeed: (Math.random() * 0.005) + 0.002,
            baseY: mesh.position.y,
            phase: Math.random() * Math.PI * 2
        };

        geometryGroup.add(mesh);
        shapes.push(mesh);
    }

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1);
    dirLight.position.set(10, 20, 10);
    scene.add(dirLight);

    const pointLight1 = new THREE.PointLight(0xFFB6D9, 1, 50);
    pointLight1.position.set(-10, 10, 10);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xA2D5F2, 1, 50);
    pointLight2.position.set(10, -10, 10);
    scene.add(pointLight2);

    // Scroll Logic
    let scrollY = window.scrollY;
    let targetScrollY = scrollY;

    const onScroll = () => {
        targetScrollY = window.scrollY;
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    // Resize Logic
    const onResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };
    window.addEventListener('resize', onResize);

    // Animation Loop
    const clock = new THREE.Clock();

    const animate = () => {
        const time = clock.getElapsedTime();

        // Smooth scroll interpolation
        scrollY = THREE.MathUtils.lerp(scrollY, targetScrollY, 0.05);

        // Parallax logic: Rotate the whole group and move it based on scroll
        geometryGroup.rotation.y = scrollY * 0.0005; // 0.1 degree per ~35px roughly (adjusted for pleasantness)
        geometryGroup.position.y = scrollY * 0.02; // Move up as we scroll down

        // Individual shape animation
        shapes.forEach(mesh => {
            mesh.rotation.x += mesh.userData.rotSpeedX;
            mesh.rotation.y += mesh.userData.rotSpeedY;

            // Floating effect
            mesh.position.y = mesh.userData.baseY + Math.sin(time + mesh.userData.phase) * 1.5;
        });

        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    };

    animate();

    // Cleanup function (optional, in case we need to unmount if this were a component)
    return () => {
        window.removeEventListener('resize', onResize);
        window.removeEventListener('scroll', onScroll);
        if (renderer.domElement.parentNode) {
            renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
        renderer.dispose();
    };
}
