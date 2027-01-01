import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { N, columns, TrainingMolar, type Tool } from '@/lib/molar'

export function createView(
  canvas: HTMLCanvasElement,
  model: TrainingMolar,
  notify: (index: number) => void,
) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(33, 1, 0.05, 30)
  const gen = new T.PMREMGenerator(renderer),
    room = new RoomEnvironment(),
    env = gen.fromScene(room, 0.05)
  scene.environment = env.texture
  scene.environmentIntensity = 0.39
  room.dispose()
  gen.dispose()
  const key = new T.DirectionalLight(0xfff8ea, 1.05)
  key.position.set(-4, 7, 3)
  const rim = new T.DirectionalLight(0xd0e6ff, 0.87)
  rim.position.set(1, 2, -4)
  scene.add(key, rim)
  const controls = new OrbitControls(camera, canvas)
  controls.enablePan = false
  controls.minDistance = 2.3
  controls.maxDistance = 10
  let cameraFrame = 0
  function view(top = false, animated = true) {
    cancelAnimationFrame(cameraFrame)
    const from = camera.position.clone(),
      focus = controls.target.clone()
    const to = top ? new T.Vector3(0, 4.92, 0.001) : new T.Vector3(2.45, 3.8, 5.08)
    const target = new T.Vector3(0, top ? 0.24 : -0.85, 0)
    const start = performance.now()
    const instant =
      !animated ||
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      from.distanceTo(to) < 0.01
    function step(time: number) {
      const f = instant ? 1 : Math.min(1, (time - start) / 310)
      const ease = 1 - (1 - f) ** 4
      camera.position.lerpVectors(from, to, ease)
      controls.target.lerpVectors(focus, target, ease)
      controls.update()
      cameraFrame = f < 1 ? requestAnimationFrame(step) : 0
    }
    step(start)
  }
  view(false, false)
  controls.addEventListener('start', () => {
    cancelAnimationFrame(cameraFrame)
    cameraFrame = 0
  })
  const surface = new T.BufferGeometry()
  const positions = new T.Float32BufferAttribute(
    columns.flatMap((c) => [c.x, c.surface, c.z]),
    3,
  )
  const colors = new T.Float32BufferAttribute(new Float32Array(N * N * 3), 3)
  const faces = []
  for (let j = 0; j < N - 1; j++)
    for (let i = 0; i < N - 1; i++) {
      const a = j * N + i
      faces.push(a, a + N, a + 1, a + 1, a + N, a + N + 1)
    }
  surface.setIndex(faces)
  surface.setAttribute('position', positions)
  surface.setAttribute('color', colors)
  const mat = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.34,
    side: T.DoubleSide,
  })
  const crown = new T.Mesh(surface, mat)
  scene.add(crown)
  // Join the perimeter vertices to tapered rings through the cervical region.
  const perimeter = Array.from({ length: 4 * (N - 1) }, (_, i) => {
    const j = i % (N - 1)
    return [j, j * N + N - 1, N * N - 1 - j, (N - 1 - j) * N][Math.floor(i / (N - 1))]
  })
  const side = new T.BufferGeometry(),
    pts: number[] = [],
    tints: number[] = [],
    tri: number[] = []
  const rings = [
    [1, 0],
    [1.016, -0.095],
    [1.02, -0.25],
    [0.996, -0.48],
    [0.94, -0.68],
    [0.87, -0.86],
    [0.825, -0.95],
    [0.81, -1.03],
    [0.65, -1.11],
    [0.01, -1.14],
  ]
  rings.forEach(([scale, y], k) =>
    perimeter.forEach((index, j) => {
      const { x, z, surface: h } = columns[index],
        n = perimeter.length,
        a = k * n + j,
        b = k * n + ((j + 1) % n)
      const flute =
        0.032 * Math.exp(-((Math.min(Math.abs(x), Math.abs(z)) / 0.085) ** 2)) * (k === 0 ? 0 : 1)
      pts.push(
        x * (scale - flute),
        k ? y + 0.02 * Math.sin(x * 5) * Math.cos(z * 4) : h,
        z * (scale - flute),
      )
      const tint = new T.Color(k < 5 ? '#ede5d7' : k < 7 ? '#d9c8ac' : '#c6ad89')
      tints.push(tint.r, tint.g, tint.b)
      if (k) tri.push(a - n, b - n, a, b - n, b, a)
    }),
  )
  side.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  side.setAttribute('color', new T.Float32BufferAttribute(tints, 3))
  side.setIndex(tri)
  side.computeVertexNormals()
  scene.add(new T.Mesh(side, mat))
  const rootMaterial = new T.MeshStandardMaterial({ color: '#dbc5a2', roughness: 0.47 })
  for (const s of [-1, 1]) {
    const root = new T.SphereGeometry(1, 52, 48),
      v = root.attributes.position
    for (let i = 0; i < v.count; i++) {
      const t = (1 - v.getY(i)) / 2
      v.setXYZ(
        i,
        s * (0.42 + 0.25 * t * t) + v.getX(i) * (0.54 - 0.4 * t),
        -0.75 - t * (s < 0 ? 2.16 : 1.96),
        v.getZ(i) * (0.99 - 0.79 * t) + 0.18 * Math.sin(t * 4),
      )
    }
    root.computeVertexNormals()
    scene.add(new T.Mesh(root, rootMaterial))
  }
  const pointer = new T.Mesh(
    new T.RingGeometry(0.92, 1, 56),
    new T.MeshBasicMaterial({
      color: 0x1674ff,
      depthTest: false,
      side: T.DoubleSide,
      transparent: true,
    }),
  )
  pointer.renderOrder = 10
  pointer.rotation.x = -Math.PI / 2
  pointer.visible = false
  scene.add(pointer)
  const ray = new T.Raycaster(),
    mouse = new T.Vector2(),
    tint = new T.Color()
  let tool: Tool = 'orbit',
    size = 0.14,
    drag = false,
    guide = true,
    frame = 0,
    last: T.Vector3 | undefined
  function render() {
    renderer.render(scene, camera)
  }
  function schedule() {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0
        render()
      })
  }
  function refresh() {
    for (let i = 0; i < columns.length; i++) {
      const c = columns[i],
        cut = model.cut[i],
        fill = model.fill[i],
        h = model.height(i)
      positions.setY(i, h)
      const exposed = c.surface - cut <= c.pulp
      const lesion = c.target > cut
      const color =
        fill > 0.002
          ? guide
            ? fill - cut > 0.03
              ? '#8069dd'
              : '#80cadd'
            : '#f6f5eb'
          : exposed
            ? '#b1374d'
            : lesion
              ? guide
                ? '#ae5726'
                : '#61351d'
              : guide && cut > c.target + 0.065
                ? '#e26f69'
                : cut > 0.015
                  ? guide && c.target
                    ? '#5cb9a5'
                    : '#e0be82'
                  : '#f5efdf'
      tint.set(color)
      const noise = 1 + 0.025 * Math.sin(i * 12.88) * Math.cos(i * 0.83)
      tint.multiplyScalar(
        noise *
          (lesion && !fill
            ? 0.72 + 0.22 * Math.sin(c.x * 51) * Math.cos(c.z * 37)
            : Math.min(1, 0.7 + h * 0.52)),
      )
      colors.setXYZ(i, tint.r, tint.g, tint.b)
    }
    positions.needsUpdate = true
    colors.needsUpdate = true
    surface.computeVertexNormals()
    // Match shading across the stationary crown edge and sidewall.
    for (const [j, i] of perimeter.entries()) {
      const normal = surface.attributes.normal
      side.attributes.normal.setXYZ(j, normal.getX(i), normal.getY(i), normal.getZ(i))
      side.attributes.color.setXYZ(j, colors.getX(i), colors.getY(i), colors.getZ(i))
    }
    side.attributes.normal.needsUpdate = true
    side.attributes.color.needsUpdate = true
    surface.computeBoundingSphere()
    surface.computeBoundingBox()
    schedule()
  }
  function paint(e: PointerEvent) {
    if (tool === 'orbit' || cameraFrame) return
    const r = canvas.getBoundingClientRect()
    mouse.set(((e.clientX - r.left) * 2) / r.width - 1, 1 - ((e.clientY - r.top) * 2) / r.height)
    ray.setFromCamera(mouse, camera)
    const hit = ray.intersectObject(crown)[0]
    pointer.visible = !!hit
    if (hit) {
      const p = hit.point
      pointer.position.copy(p)
      pointer.scale.setScalar(size)
      if (drag && (!last || Math.hypot(p.x - last.x, p.z - last.z) >= size * 0.3)) {
        const steps = last
          ? Math.min(
              15,
              Math.max(1, Math.round(Math.hypot(p.x - last.x, p.z - last.z) / (size * 0.33))),
            )
          : 1
        for (let i = 1; i <= steps; i++) {
          const at = last ? last.clone().lerp(p, i / steps) : p
          model.stroke(tool, at.x, at.z, size)
        }
        last = p.clone()
        refresh()
        notify(hit.face!.a)
      }
    } else last = undefined
    schedule()
  }
  function down(e: PointerEvent) {
    if (cameraFrame || tool === 'orbit' || !e.isPrimary || e.button !== 0) return
    drag = true
    canvas.setPointerCapture(e.pointerId)
    model.snapshot()
    paint(e)
  }
  function up() {
    drag = false
    last = undefined
    pointer.visible = false
    schedule()
  }
  function leave() {
    if (!drag) up()
  }
  const resize = new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.fov = T.MathUtils.radToDeg(
      2 * Math.atan(Math.tan(T.MathUtils.degToRad(16.5)) / Math.min(1, camera.aspect * 1.14)),
    )
    camera.updateProjectionMatrix()
    schedule()
  })
  resize.observe(canvas)
  controls.addEventListener('change', schedule)
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', paint)
  canvas.addEventListener('lostpointercapture', up)
  canvas.addEventListener('pointerleave', leave)
  refresh()
  return {
    refresh,
    view,
    configure(next: Tool, radius: number, show: boolean) {
      up()

      controls.enabled = next === 'orbit'
      canvas.style.cursor = controls.enabled ? 'grab' : 'crosshair'
      tool = next
      size = radius
      guide = show
      refresh()
    },
    dispose() {
      resize.disconnect()
      controls.dispose()
      cancelAnimationFrame(cameraFrame)
      cancelAnimationFrame(frame)
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', paint)
      canvas.removeEventListener('lostpointercapture', up)
      canvas.removeEventListener('pointerleave', leave)
      scene.traverse((obj) => {
        if (obj instanceof T.Mesh) {
          obj.geometry.dispose()
          obj.material.dispose()
        }
      })
      env.dispose()
      renderer.dispose()
    },
  }
}
