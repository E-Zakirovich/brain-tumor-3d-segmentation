import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { CLASSES } from './classes.js'
import { surface } from './surface.js'
import { anchorOf, makeLabels } from './labels.js'

function makeMesh({ positions, indices }, color) {
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: 0.75, side: THREE.DoubleSide }))
}

export default function Brain3D({ images, labels, brainOpacity, cut, visible, resetKey, playing, spark, onChoose, onReady }) {
  const holderRef = useRef(null)
  const viewRef = useRef(null)
  // read by the animation loop, so it always sees the newest values
  const liveRef = useRef(null)
  liveRef.current = { visible, spark, onChoose, onReady }
  // build the scene and the surfaces once per case
  useEffect(() => {
    const holder = holderRef.current
    const [, depth, height, width] = images.shape
    const sizes = [width, height, depth]

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.localClippingEnabled = true
    holder.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(30, 1, 1, 2000)
    camera.position.set(-300, 120, 300)
    scene.add(camera, new THREE.AmbientLight(0xffffff, 0.6))
    const light = new THREE.DirectionalLight(0xffffff, 2.2)
    light.position.set(-1, 1.5, 1)
    camera.add(light) // the light follows the camera

    // channel 0 is t1n: dark fluid between the folds is left out, which shows the folds
    const brain = makeMesh(surface((i) => images.data[i] !== 0 && images.data[i] > -1, sizes), '#d9d0c9')
    const parts = {}
    for (const [label, { rgb }] of Object.entries(CLASSES)) {
      if (!labels) break
      const wanted = Number(label)
      parts[label] = makeMesh(surface((i) => labels.data[i] === wanted, sizes), new THREE.Color(`rgb(${rgb.join(',')})`))
    }
    // depth-only copy: when see-through, only the nearest brain surface is drawn, not every inner fold
    const front = new THREE.Mesh(brain.geometry, new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true, side: THREE.DoubleSide }))
    front.renderOrder = 1
    brain.renderOrder = 2
    scene.add(brain, front, ...Object.values(parts))

    const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), depth)
    const meshes = [brain, front, ...Object.values(parts)]
    meshes.forEach((mesh) => (mesh.material.clippingPlanes = [plane]))

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enablePan = false
    controls.enableZoom = false // scrolling changes the size of the whole object instead
    // with these, shift + drag and right drag rotate, a plain drag moves the object
    controls.mouseButtons = { LEFT: THREE.MOUSE.PAN, RIGHT: THREE.MOUSE.ROTATE }
    controls.autoRotateSpeed = 1.5 // slow, it carries on after you drag

    // moving the cursor over the brain, without pressing, turns it
    let last = null
    function onHover(event) {
      if (event.buttons !== 0 || event.pointerType !== 'mouse') return (last = null)
      // away from the model the cursor is free: no turning, no grabbing
      const box = holder.getBoundingClientRect()
      const near = Boolean(event.target.closest('[data-label]')) || isNear(event.clientX - box.left, event.clientY - box.top)
      holder.dataset.away = !near
      if (!near || event.target.closest('[data-label]')) return (last = null)
      if (last) {
        const around = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
        around.theta -= (event.clientX - last.x) * 0.004
        around.phi = Math.max(0.05, Math.min(Math.PI - 0.05, around.phi - (event.clientY - last.y) * 0.004))
        camera.position.setFromSpherical(around).add(controls.target)
        controls.update()
      }
      last = { x: event.clientX, y: event.clientY }
    }
    const onLeave = () => (last = null)
    holder.addEventListener('pointermove', onHover)
    holder.addEventListener('pointerleave', onLeave)

    const names = makeLabels(
      holder,
      Object.entries(parts)
        .map(([label, mesh]) => ({
          label,
          name: CLASSES[label].name,
          color: `rgb(${CLASSES[label].rgb.join(',')})`,
          anchor: anchorOf(mesh.geometry.attributes.position.array, THREE.Vector3, { 1: 0, 2: 1, 3: -1 }[label]),
        }))
        .filter(({ anchor }) => anchor),
      (label) => liveRef.current.onChoose(label),
    )

    // the chosen part glows with three soft pulses
    let sparked = null
    let sparkStart = 0
    function pulse(time) {
      const { spark } = liveRef.current
      if (spark !== sparked) [sparked, sparkStart] = [spark, time]
      const progress = (time - sparkStart) / 1800
      const strength = spark && progress < 1 ? Math.sin(progress * Math.PI * 3) ** 2 : 0
      for (const [label, mesh] of Object.entries(parts)) {
        const glow = spark?.label === label ? strength : 0
        mesh.material.emissive.copy(mesh.material.color).multiplyScalar(glow * 0.9)
        if (label === '2') mesh.material.opacity = 0.4 + glow * 0.5
      }
    }

    // is any part of the model within 0.5 cm (about 19 pixels) of the cursor?
    function isNear(x, y) {
      renderer.render(scene, camera)
      const gl = renderer.getContext()
      const ratio = renderer.getPixelRatio()
      const reach = Math.round(19 * ratio)
      const side = reach * 2 + 1
      const pixels = new Uint8Array(side * side * 4)
      gl.readPixels(Math.round(x * ratio) - reach, gl.drawingBufferHeight - Math.round(y * ratio) - reach, side, side, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
      for (let i = 0; i < side * side; i++) {
        const [dx, dy] = [(i % side) - reach, Math.floor(i / side) - reach]
        if (pixels[i * 4 + 3] > 0 && dx * dx + dy * dy <= reach * reach) return true
      }
      return false
    }

    const observer = new ResizeObserver(() => {
      const { clientWidth, clientHeight } = holder
      if (!clientWidth || !clientHeight) return
      renderer.setSize(clientWidth, clientHeight)
      camera.aspect = clientWidth / clientHeight
      // step back on narrow screens so the whole brain stays in view
      camera.zoom = Math.min(1, camera.aspect)
      camera.updateProjectionMatrix()
      renderer.render(scene, camera) // draw at once, a resized canvas is blank until then
    })
    observer.observe(holder)
    let ready = false
    renderer.setAnimationLoop((time) => {
      controls.update()
      pulse(time)
      renderer.render(scene, camera)
      names.update(camera, ({ label, anchor }) => liveRef.current.visible[label] && anchor.y <= plane.constant)
      // tell the app once the first picture is on screen
      if (!ready) liveRef.current.onReady()
      ready = true
    })
    viewRef.current = { brain, front, parts, plane, depth, controls }

    return () => {
      renderer.setAnimationLoop(null)
      observer.disconnect()
      names.remove()
      holder.removeEventListener('pointermove', onHover)
      holder.removeEventListener('pointerleave', onLeave)
      controls.dispose()
      meshes.forEach((mesh) => {
        mesh.geometry.dispose()
        mesh.material.dispose()
      })
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    }
  }, [images, labels])

  useEffect(() => {
    const { brain, front, parts, plane, depth } = viewRef.current
    const material = brain.material
    brain.visible = brainOpacity > 0
    material.opacity = brainOpacity
    material.transparent = brainOpacity < 1
    material.depthWrite = brainOpacity >= 1
    material.needsUpdate = true
    front.visible = brain.visible && brainOpacity < 1
    Object.entries(parts).forEach(([label, mesh]) => {
      mesh.visible = visible[label]
      // edema is see-through so the core inside it stays visible
      if (label === '2') Object.assign(mesh.material, { transparent: true, opacity: 0.4, depthWrite: false })
    })
    plane.constant = depth * (0.5 - cut)
  }, [images, labels, brainOpacity, cut, visible])

  useEffect(() => {
    viewRef.current.controls.autoRotate = playing
  }, [images, labels, playing])

  useEffect(() => {
    if (resetKey) viewRef.current.controls.reset()
  }, [resetKey])

  return <div ref={holderRef} className="stage" role="img" aria-label="Rotatable 3D view of the brain" />
}
