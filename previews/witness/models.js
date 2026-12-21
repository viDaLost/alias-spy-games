const wood = 0x8e502d,
  oak = 0xb87845,
  dark = 0x432637,
  rope = 0xd4a063,
  gold = 0xffbb46,
  white = 0xffefce,
  blue = 0x397395,
  clay = 0xc06340,
  sand = 0xe5b477,
  leaf = 0x578450
const coats = [0xa54531, 0x346878, 0x734561, 0xb57736, 0x45736a, 0xf3d7a1, 0x485287, 0x9d6943]
function man(x, y, z, a = 0, id = 0, act = '', scale = 1) {
  let oldLayer = layer
  layer = 7
  let skin = [0xbe7447, 0xd99054, 0xad643e, 0xe29b61][abs(id) % 4],
    cloth = id === 8 ? white : coats[id % 8],
    scarf = id === 8 ? 0xa73a30 : id === 0 ? 0x214762 : coats[(id + 3) % 8],
    hair = id === 9 ? 0xe4cdb0 : 0x492631
  let step = sin(7 * time + x * 0.03 + id),
    walking = act === 'walk' || act === 'carry' || act === 'run',
    stride = walking ? step * (act === 'run' ? 0.43 : 0.26) : 0,
    pr = act === 'pray',
    sleep = act === 'sleep',
    raise = act === 'speak' || act === 'hammer' || act === 'row',
    bend = pr ? 0.21 : 0
  group(
    x,
    y,
    z,
    a,
    () => {
      if (sleep) {
        for (let i = 0; i < 8; i++) B(0, 0.034, i * 0.24 - 0.84, 0.93, 0.068, 0.239, i % 2 ? rope : oak)
        B(0, 0.16, 0.67, 0.67, 0.25, 0.49, white)
        B(0, 0.29, -0.25, 0.58, 0.41, 1.21, cloth)
        B(0, 0.31, 0.18, 0.61, 0.44, 0.28, scarf)
        B(0, 0.43, 0.58, 0.43, 0.42, 0.46, skin)
        B(0, 0.43, 0.75, 0.49, 0.48, 0.21, hair)
        B(0.11, 0.61, 0.39, 0.2, 0.08, 0.28, hair)
        return
      }
      let h = (pr ? -0.36 : 0) + abs(stride) * 0.21 + sin(time * 2.7 + id) * 0.012
      for (let s of [-1, 1]) {
        let lift = walking ? max(0, s * cos(time * 7 + id)) * 0.125 : 0
        B(0.127 * s, 0.078 + lift, stride * s - (pr ? 0.25 : 0), 0.19, 0.14, 0.31, dark)
        if (!pr) line(0.127 * s, 0.52, 0, 0.127 * s, 0.12 + lift, stride * s, 0.167, skin)
      }
      B(0, 0.57 + h, 0, 0.53, 0.52, 0.45, cloth)
      B(0, 0.347 + h, 0, 0.544, 0.073, 0.46, scarf)
      B(0, 0.98 + h, bend * 0.35, 0.49, 0.52, 0.34, cloth, 0, bend)
      B(0, 0.8 + h, 0.02, 0.54, 0.105, 0.43, wood)
      B(-0.137, 1.017 + h, 0.198 + bend * 0.55, 0.14, 0.55, 0.069, scarf, 0, bend, -0.18)
      B(0, 1.221 + h, 0.016 + bend * 0.68, 0.55, 0.138, 0.42, scarf)
      let hy = h + 1.5 + (pr ? -0.055 : 0),
        hz = 0.035 + bend + 0.026 * sin(time * 1.6 + id)
      B(0, hy, hz, 0.406, 0.443, 0.39, skin, 0, bend)
      B(0, hy + 0.185, hz - 0.025, 0.46, 0.156, 0.465, hair)
      B(0, hy - 0.023, hz - 0.179, 0.447, 0.42, 0.147, hair)
      B(0, hy - 0.178, hz + 0.15, 0.388, 0.173, 0.166, hair)
      B(0, hy - 0.06, hz + 0.208, 0.074, 0.085, 0.081, skin)
      for (let s of [-1, 1]) {
        B(0.102 * s, hy + 0.026, hz + 0.2, 0.052, 0.054, 0.03, 0x291e28)
        B(0.212 * s, hy + 0.069, hz - 0.031, 0.043, 0.24, 0.31, hair)
        let hand = pr
          ? 1.18
          : raise && (s === 1 || act === 'row')
            ? 1.34 + 0.24 * sin(time * (act === 'hammer' ? 6 : 2))
            : 0.69
        let hx = pr ? 0.124 * s : 0.345 * s,
          hz2 = pr ? 0.515 : raise ? 0.43 : -stride * s + 0.058
        line(0.3 * s, 1.18 + h, 0, 0.34 * s, 0.924 + h + max(0, hand - 0.8) * 0.39, hz2 * 0.5, 0.204, cloth)
        line(0.34 * s, 0.924 + h + max(0, hand - 0.8) * 0.39, hz2 * 0.5, hx, hand + h, hz2, 0.134, skin)
        B(hx, hand + h, hz2, 0.14, 0.16, 0.145, skin)
        if (act === 'hammer' && s > 0) {
          B(hx, hand + h + 0.19, hz2, 0.064, 0.47, 0.064, oak)
          B(hx, hand + h + 0.39, hz2, 0.15, 0.13, 0.28, dark)
        }
      }
      if (id % 3 === 1 || id === 0) {
        B(0, hy + 0.235, hz, 0.52, 0.14, 0.51, id === 0 ? white : scarf)
        B(0, hy + 0.31, hz, 0.4, 0.06, 0.37, white)
        B(-0.23, hy + 0.03, hz - 0.083, 0.108, 0.48, 0.27, white)
      }
      if (act === 'carry') crate(0, 0.68, 0.49, 0.63)
    },
    scale,
  )
  layer = oldLayer
}
function crate(x, y, z, w = 0.85) {
  B(x, y + w * 0.5, z, w, w, w, oak)
  for (let s of [-1, 1]) {
    B(x + s * w * 0.32, y + w * 0.5, z, 0.08, w * 1.04, w * 1.05, wood)
    B(x, y + w * 0.5, z + s * w * 0.32, w * 1.06, w * 1.05, 0.056, wood)
  }
  B(x, y + w * 0.9, z, w * 1.056, 0.066, w * 1.05, rope)
}
function jar(x, y, z, k = 1) {
  for (let [i, w] of [0.32, 0.54, 0.65, 0.66, 0.54, 0.31, 0.24, 0.32].entries())
    B(x, y + k * (0.055 + i * 0.11), z, w * k, 0.11 * k, w * k, i === 4 || i === 2 ? rope : clay)
  B(x, y + 0.882 * k, z, 0.21 * k, 0.01, 0.21 * k, dark)
}
function lamp(x, y, z) {
  lights.push(x, y, z)
  B(x, y - 0.18, z, 0.34, 0.083, 0.34, wood)
  B(x, y, z, 0.192, 0.27 + 0.06 * sin(time * 8), 0.19, gold, 0, 0, 0, 1)
  B(x, y + 0.189, z, 0.29, 0.091, 0.29, dark)
  for (let s of [-1, 1]) B(x + s * 0.128, y, z, 0.032, 0.4, 0.032, dark)
}
function palm(x, z, k = 1, y = 0) {
  group(
    x,
    y,
    z,
    0,
    () => {
      for (let i = 0; i < 12; i++)
        B(i * i * 0.003, i * 0.34, z * 0, 0.39, 0.362, 0.38, i % 2 ? wood : oak, 0, 0, -0.074)
      for (let j = 0; j < 10; j++)
        for (let i = 0; i < 8; i++) {
          let a = j * 2.4,
            v = i * 0.34,
            h = 4 + sin(i * 0.46) * (0.86 + 0.4 * sin(j)) - i * 0.079 + 0.08 * sin(time * 1.8 + j) * v
          B(
            0.42 + v * cos(a),
            h,
            v * sin(a),
            0.51,
            0.19,
            0.15 + 0.51 * sin(i * 0.39),
            [0x4e7847, 0x709247, 0x8daa51][j % 3],
            -a,
          )
        }
    },
    k,
  )
}
function house(x, z, k = 1, h = 4) {
  let w = k * 4,
    c = [0xde9961, 0xeabc83, 0xbc7751, 0xfad194][floor(r(x + z) * 4)]
  B(x, h * 0.5, z, w, h, 4, c)
  B(x, h, z, w + 0.3, 0.23, 4.35, oak)
  for (let i = -1; i <= 1; i += 2) {
    B(x + i * w * 0.33, h * 0.65, z + 2, 0.52, 0.8, 0.034, dark)
    B(x + i * w * 0.33, h * 0.65, z + 2.035, 0.068, 0.81, 0.06, rope)
    B(x + i * w * 0.33, h * 0.65 - 0.44, z + 2, 0.75, 0.14, 0.36, white)
    B(x + i * w * 0.5, h + 0.35, z, 0.21, 0.76, 4, c)
  }
  for (let i = -w / 2; i < w / 2; i += 0.51) B(x + i, h - 0.25, z + 2, 0.135, 0.16, 0.52, wood)
  B(x, 1.02, z + 2, 0.99, 2.04, 0.024, dark)
  B(x, 2.09, z + 2, 1.27, 0.15, 0.36, wood)
  for (let i = -4; i <= 4; i++)
    B(x + i * 0.32, 2.4 + 0.045 * sin(i + time), z + 2.8, 0.33, 0.083, 1.66, i % 2 ? clay : white, 0, 0.183)
  for (let s of [-1, 1]) B(x + s * 1.31, 1.11, z + 3.46, 0.1, 2.22, 0.1, wood)
}
function ground(w = 80, d = 80, z = 0, c = sand) {
  layer = 0
  B(0, -0.26, z, w, 0.5, d, c)
  for (let i = 0; i < 720; i++) {
    let x = (r(i) - 0.5) * w,
      v = (r(i + 0.6) - 0.5) * d + z
    B(
      x,
      -0.009,
      v,
      0.08 + r(i + 3) * 0.65,
      0.018,
      0.12 + r(i + 4) * 0.26,
      i % 2 ? c - 0x0d0e08 : c + 0x090909,
    )
  }
  layer = 2
}
function hills(radius = 45, base = 0, c = 0xa6644b) {
  layer = 2
  for (let i = 0; i < 62; i++) {
    let a = (i * T) / 62,
      x = radius * cos(a),
      z = radius * sin(a),
      h = 1 + 9 * r(i) + 5 * sin(a * 3) ** 2
    for (let j = 0; j < 4; j++)
      B(x, base + (h * j) / 4 - 2, z, 12 - j * 2, h / 4 + 4, 11 - j * 2, c - j * 0x050405, -a)
  }
}
function bird(x, y, z, c = white, k = 1) {
  B(x, y, z, 0.2 * k, 0.23 * k, 0.69 * k, c)
  B(x, y + 0.11 * k, z - 0.31 * k, 0.23 * k, 0.23 * k, 0.25 * k, c)
  for (let s of [-1, 1])
    line(x, y, z, x + s * k * 0.79, y + sin(time * 6 + x) * k * 0.37, z + 0.11 * k, 0.14 * k, c)
}
function motes(x, z, wet = 0) {
  layer = 0
  for (let i = 1; i < 100 * quality; i++) {
    let a = x + r(i) * 22 - 11,
      d = z + r(i + 0.3) * 22 - 11,
      y = (r(i + 0.8) * 8 + time * 0.22) % 8
    let k = 0.012 + 0.022 * r(i + 2)
    B(a + sin(time + i), y, d, k, k, k, wet ? 0x7dc7d7 : 0xffe6a3, 0, 0, 0, 1)
  }
  if (weather > 0.1 && !inside) {
    flash = weather * max(0, 1 - abs((time % 8) - 2) * 6, 0.7 - abs((time % 8) - 2.37) * 8) * 0.52
    for (let i = 0; i < 540 * quality * weather; i++) {
      let y = (r(i) * 15 + time * 11) % 15
      B(
        x + r(i + 0.76) * 22 - 11 + y * 0.29,
        11 - y,
        z + r(i + 0.23) * 22 - 11,
        0.012,
        0.34,
        0.012,
        0x8eacbf,
        0,
        0.1,
        0.29,
        1,
      )
    }
  }
}
function hull(x, y, z, a, k = 1, storm = 0, big = true) {
  group(
    x,
    y,
    z,
    a,
    () => {
      for (let j = -10; j <= 10; j++) {
        let q = abs(j / 10),
          w = 3.12 - 2.69 * q ** 4,
          h = q ** 4
        for (let i = 0; i < 5; i++)
          B(
            0,
            -1.59 + i * 0.331 + h * 0.71,
            j * 0.77,
            w * (1.55 + i * 0.1),
            0.333,
            0.79,
            i % 2 ? wood : 0x73402b,
          )
        for (let i = -3; i <= 3; i++)
          B(
            (i * w) / 3.5,
            -0.076 + h * 0.66,
            j * 0.77,
            w / 3.5 - 0.012,
            0.15,
            0.764,
            (i + j) % 2 ? oak : 0xa4683e,
          )
        for (let s of [-1, 1]) {
          for (let i = 0; i < 3; i++)
            B(s * w, 0.12 + i * 0.246 + h * 0.76, j * 0.77, 0.18, 0.239, 0.81, i === 2 ? rope : wood)
          if (j % 2 === 0) B(s * (w - 0.07), 0.38 + h * 0.67, j * 0.77, 0.23, 0.96, 0.19, wood)
        }
      }
      B(0, 3.8, -1, 0.29, 8, 0.29, wood)
      for (let i = 0; i < 8; i++) B(0, 0.16 + i * 0.078, -1, 0.33, 0.047, 0.35, rope)
      for (let s of [-1, 1]) {
        for (let i of [-4, 2, 4]) line(0, 7.3, -1, s * 2.91, 0.73, i, 0.05, rope)
        line(0, 7.7, -1, 0, 1, s * 7.62, 0.052, wood)
        B(0, 1.15, s * 7.78, 0.26, 1.77, 0.27, wood, 0, 0.25 * s)
      }
      B(0, 7.18, -1, 7.75, 0.16, 0.15, wood)
      for (let i = -8; i <= 8; i++)
        for (let j = 0; j < 14; j++) {
          let v = j / 14,
            wind = sin(PI * v) * (0.96 + 0.19 * storm * sin(time * 4 + i * 0.44 + j * 0.18))
          B(
            i * 0.423,
            6.94 - v * 4.05 + 0.19 * v * (i / 8) ** 2,
            -1.19 - wind + 0.1 * sin(time * 2 + i * 0.6) * v,
            0.429,
            0.327,
            0.16,
            abs(i) === 7 || j === 1 || j === 12 ? clay : i % 3 ? white : 0xecd3a5,
            0,
            0.52 * cos(PI * v),
          )
        }
      for (let i = 0; i < 10; i++)
        B(-i * 0.143, 7.67 + sin(i * 0.76 + time * 4) * 0.092, -1, 0.17, 0.42 - i * 0.029, 0.07, 0xbe402b)
      if (big) {
        crate(-2, 0, 2)
        crate(-2, 0.88, 2, 0.61)
        jar(-2, 0, 3)
        crate(2, 0, -3)
        lamp(2.6, 1, 1.9)
        lamp(-2.61, 1, -2)
        for (let i = 0; i < 23; i++) {
          let a = (i * T) / 23
          B(-1.65 + 0.54 * cos(a), 0.08, 4 + 0.54 * sin(a), 0.165, 0.14, 0.166, rope)
        }
        for (let s of [-1, 1]) B(s * 0.9, 0.27, -4, 0.119, 0.62, 2, wood)
        for (let i of [-5, -3]) B(0, 0.27, i, 1.89, 0.62, 0.12, wood)
        B(0, 0.016, -4, 1.69, 0.041, 1.89, 0x271c2a)
        for (let i = 0; i < 4; i++) B(0, 0.05 - i * 0.04, -3.22 - i * 0.34, 1.57, 0.079, 0.18, oak)
      }
    },
    k,
  )
}
function whale(x, y, z, k = 1) {
  group(
    x,
    y,
    z,
    0,
    () => {
      for (let i = 0; i < 25; i++) {
        let q = i / 24,
          f = 0.23 + sqrt(1 - (2 * q - 1) ** 2) * (1.36 - q * 1.23),
          s = sin(time * 2.34 - q * 5) * q * q * 1.8
        for (let j = -3; j <= 3; j++)
          B(
            (i - 9) * 0.69,
            s + j * 0.64 * f,
            0,
            0.725,
            0.68 * f,
            6 * f * sqrt(1 - (j / 3.7) ** 2),
            j < -1 ? 0x789da7 : j === -1 ? 0x2d5a71 : 0x1b3951,
          )
        if (i > 1 && i < 13)
          for (let side of [-1, 1]) {
            B((i - 9) * 0.69, s - 0.34 * f, side * 3 * f, 0.72, 0.093, 0.083, 0x112036)
            if (i > 2 && i < 10) B((i - 9) * 0.69, s - 1.51 * f, side * 2.17 * f, 0.29, 0.12, 0.174, 0x638d98)
          }
        if (i === 4)
          for (let l of [-1, 1]) {
            B(-3.45, 0.04, 3 * f * l, 0.4, 0.38, 0.28, 0x091326)
            B(-3.49, 0.12, 3.08 * f * l, 0.082, 0.08, 0.08, white, 0, 0, 0, 1)
          }
        if (i >= 21)
          for (let side of [-1, 1])
            for (let q = 0; q < 6; q++) {
              let f = q / 6
              B(
                (i - 9) * 0.69 + f * f * 1.58,
                s + f * 0.42,
                side * (0.33 + 0.63 * q),
                0.79,
                0.27,
                0.68,
                0x193e5b,
                0,
                0,
                0.19 * sin(time * 2.34 - 5),
              )
            }
      }
      for (let s of [-1, 1])
        for (let i = 0; i < 8; i++)
          B(i * 0.41, -1.33 - i * 0.176, s * (2.44 + i * 0.48), 1.87 - i * 0.148, 0.4, 0.64, 0x24465f)
    },
    k,
  )
}
function animal(x, z, a, type = 0, k = 1, walk = false, y = 0) {
  let lion = type === 1,
    c = [0xefe1bf, 0xe8a04a, 0x956048, 0xc99769, 0x8b8683][type],
    mane = 0x8e4828
  group(
    x,
    y,
    z,
    a,
    () => {
      let breath = sin(time * 2.3 + x) * 0.025,
        lying = lion && !walk ? S((sin(time * 0.55 + x) + 0.4) * 1.3) : 0,
        h = 0.81 + breath - 0.39 * lying
      B(0, h, 0, 0.68, 0.67, 1.43, c)
      B(0, h + 0.25, 0, 0.56, 0.27, 1.21, c)
      for (let s of [-1, 1])
        for (let q of [-1, 1]) {
          let stride = walk ? 0.21 * q * s * sin(time * 6) : 0
          line(s * 0.22, h - 0.21, q * 0.49, s * 0.24, 0.09, q * (0.54 + 0.34 * lying) + stride, 0.17, c)
          B(s * 0.24, 0.084, q * (0.54 + 0.34 * lying) + stride, 0.19, 0.16, 0.29, lion ? rope : dark)
        }
      let f = 0.12 * sin(time * 1.6 + x),
        u = h + 0.39 + 0.11 * sin(time + x)
      if (lion) {
        B(0, u, 0.63, 0.94, 0.87, 0.52, mane)
        B(0, u, 0.65, 0.76, 1.04, 0.42, mane)
        for (let j = 0; j < 12; j++)
          B(
            0.42 * sin((j * T) / 12),
            u + 0.45 * cos((j * T) / 12),
            0.76,
            0.203,
            0.24,
            0.31,
            j % 2 ? mane : 0xa6552d,
          )
      }
      B(f, u, 0.92, 0.6, 0.54, 0.56, c)
      for (let s of [-1, 1]) {
        B(f + s * 0.17, u + 0.05, 1.21, 0.074, 0.067, 0.034, 0x211422)
        B(f + s * 0.255, u + 0.29, 0.9, 0.179, 0.17, 0.19, c)
        if (type === 2) line(f + s * 0.22, u + 0.2, 0.93, f + s * 0.51, u + 0.61, 0.89, 0.091, white)
      }
      B(f, u - 0.12, 1.21, 0.41, 0.224, 0.28, white)
      B(f, u - 0.046, 1.364, 0.177, 0.115, 0.06, dark)
      let j = 0.35 * sin(time * 2 + x)
      line(0, h + 0.13, -0.64, j, h - 0.34, -1.23, 0.078, c)
      B(j, h - 0.34, -1.23, 0.13, 0.16, 0.13, mane)
    },
    k,
  )
}
