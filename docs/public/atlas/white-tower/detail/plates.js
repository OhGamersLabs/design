import { elevations } from './facade.js'
import { entries } from './entries.js'
import { sections } from './sections.js'
import { car, market, rose, yard, tower, ferry, bridge } from './civic.js'
import { grip } from './fittings.js'
import { action, doorway } from './instruments.js'

const figures = {
  faces: ['L6', '四面立面', elevations],
  grade: ['L6', '接坡剖面', sections],
  entry: ['L6', '门前与室内', entries],
  lane: ['L6', '入户巷道', entries],
  shop: ['L6', '提篮与东阶', market, true],
  bank: ['L6', '渡口剖面', ferry, true],
  tower: ['L6', '四街口', tower, true],
  rose: ['L6', '门与环廊', rose, true],
  yard: ['L6', '展场走法', yard, true],
  car: ['L6', '厢体与停靠', car, true],
  bridge: ['L6', '桥头高差', bridge],
  fold: ['L6', '折返梯段', bridge],
  door: ['L7', '门前站姿', doorway, true],
  use: ['L7', '操作与反馈', action, true],
  part: ['L7', '原寸零件', grip],
}

export function tabs(m) {
  const keys =
    m.kind !== 'lot'
      ? [m.kind]
      : m.market
        ? ['shop', 'faces', 'grade']
        : m.rib
          ? ['grade', 'faces']
          : [...(m.pier ? ['bank'] : []), 'faces', 'grade', m.floor ? 'entry' : 'lane', 'door']
  return [...keys, 'use', 'part'].map((id) => {
    const [level, title, draw, interactive] = figures[id]
    const reference = m.sample !== m.key && ['use', 'part'].includes(id)
    return {
      id,
      level,
      title: reference ? (id === 'use' ? '同类操作点' : '同类零件') : title,
      draw,
      reference,
      states: interactive ? (id === 'door' ? m.opening.states : m.device.states) : null,
    }
  })
}

export function exportRecord(m) {
  const {
    key,
    sheet,
    group,
    lot,
    outline,
    section,
    floor,
    access,
    door,
    w,
    h,
    y,
    lane,
    event,
    device,
    role,
    sample,
    family,
    rooms,
    service,
    car,
    paths,
    segments,
    title,
  } = m
  return {
    key,
    title,
    group,
    role,
    sheet,
    lot,
    outline,
    section,
    floor,
    access,
    lane,
    entry: lane ? { xz: door, w, h, y, opening: m.opening } : null,
    family,
    rooms,
    activity: { source: sample, event, device },
    service,
    car,
    paths,
    segments,
  }
}
