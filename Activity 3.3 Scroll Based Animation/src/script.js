import * as THREE from 'three'
import * as dat from 'lil-gui'

/**
 * Base setup
 */
const canvas = document.querySelector('canvas.webgl')
const scene = new THREE.Scene()

/**
 * Default parameters for each galaxy
 */
const galaxyParams = [
    {
        name: 'Galaxy 1 – Cosmic Clouds',
        count: 8000,
        size: 0.01,
        radius: 2.0,
        branches: 5,
        spin: 1.2,
        randomness: 0.57,
        randomnessPower: 1.5,
        insideColor: '#ff6030',
        outsideColor: '#1b3984',
        position: [4.5, 0, 0],
        extraRandomness: 1.8
    },
    {
        name: 'Galaxy 2 – Spiral Galaxy',
        count: 8000,
        size: 0.01,
        radius: 2.3,
        branches: 6,
        spin: 1.2,
        randomness: 0.25,
        randomnessPower: 3,
        insideColor: '#30ff89',
        outsideColor: '#1b84a3',
        position: [-3.5, -7, 0],
        extraRandomness: 1
    },
    {
        name: 'Galaxy 3 – Galactic Harmony',
        count: 12000,
        size: 0.01,
        radius: 2.3,
        branches: 10,
        spin: 1.2,
        randomness: 0.35,
        randomnessPower: 3.3,
        insideColor: '#ffb630',
        outsideColor: '#a31b84',
        position: [4.5, -12, 0],
        extraRandomness: 1
    }
]

let galaxies = []

/**
 * Galaxy generator
 */
function createGalaxy(params) {
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(params.count * 3)
    const colors = new Float32Array(params.count * 3)

    const colorInside = new THREE.Color(params.insideColor)
    const colorOutside = new THREE.Color(params.outsideColor)

    for (let i = 0; i < params.count; i++) {
        const i3 = i * 3
        const radius = Math.random() * params.radius
        const spinAngle = radius * params.spin
        const branchAngle = (i % params.branches) / params.branches * Math.PI * 2

        const randomX = Math.pow(Math.random(), params.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * params.randomness * radius * params.extraRandomness
        const randomY = Math.pow(Math.random(), params.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * params.randomness * radius * params.extraRandomness
        const randomZ = Math.pow(Math.random(), params.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * params.randomness * radius * params.extraRandomness

        positions[i3] = Math.cos(branchAngle + spinAngle) * radius + randomX
        positions[i3 + 1] = randomY
        positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ

        const mixedColor = colorInside.clone().lerp(colorOutside, radius / params.radius)
        colors[i3] = mixedColor.r
        colors[i3 + 1] = mixedColor.g
        colors[i3 + 2] = mixedColor.b
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const material = new THREE.PointsMaterial({
        size: params.size,
        sizeAttenuation: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true
    })

    const points = new THREE.Points(geometry, material)
    points.position.set(...params.position)
    scene.add(points)
    return points
}

/**
 * Generate all galaxies
 */
function generateGalaxies() {
    galaxies.forEach(g => scene.remove(g))
    galaxies = galaxyParams.map(params => createGalaxy(params))
}

generateGalaxies()

/**
 * GUI setup
 */
const gui = new dat.GUI({ width: 320 })
gui.hide() // start hidden

// Toggle GUI with G key
window.addEventListener('keydown', e => {
    if (e.key.toLowerCase() === 'g') {
        gui._hidden ? gui.show() : gui.hide()
    }
})

// Create individual folders for each galaxy
galaxyParams.forEach((params, index) => {
    const folder = gui.addFolder(params.name)

    folder.add(params, 'count').min(1000).max(20000).step(500).onFinishChange(generateGalaxies)
    folder.add(params, 'size').min(0.001).max(0.05).step(0.001).onFinishChange(generateGalaxies)
    folder.add(params, 'radius').min(0.5).max(4).step(0.1).onFinishChange(generateGalaxies)
    folder.add(params, 'branches').min(2).max(10).step(1).onFinishChange(generateGalaxies)
    folder.add(params, 'spin').min(-2).max(2).step(0.1).onFinishChange(generateGalaxies)
    folder.add(params, 'randomness').min(0).max(1).step(0.01).onFinishChange(generateGalaxies)
    folder.add(params, 'randomnessPower').min(1).max(10).step(0.1).onFinishChange(generateGalaxies)
    folder.addColor(params, 'insideColor').onFinishChange(generateGalaxies)
    folder.addColor(params, 'outsideColor').onFinishChange(generateGalaxies)
})

/**
 * Camera
 */
const sizes = { width: window.innerWidth, height: window.innerHeight }
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.z = 6
scene.add(camera)

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true })
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

/**
 * Resize
 */
window.addEventListener('resize', () => {
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()
    renderer.setSize(sizes.width, sizes.height)
})

/**
 * Scroll-based camera movement
 */
window.addEventListener('scroll', () => {
    const scrollY = window.scrollY
    camera.position.y = -(scrollY / sizes.height) * 6
})

/**
 * Animation
 */
const clock = new THREE.Clock()
function tick() {
    const elapsed = clock.getElapsedTime()

    galaxies.forEach((g, i) => {
        const speed = 0.2 - i * 0.05
        g.rotation.y = elapsed * speed
        g.rotation.x = elapsed * (0.08 - i * 0.02)
    })

    renderer.render(scene, camera)
    requestAnimationFrame(tick)
}
tick()
