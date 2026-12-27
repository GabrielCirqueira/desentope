// Os objetos do mapa que o cartão usa para dizer onde está a última sujeira: "atrás do banco".

/** Até esta distância o objeto serve de referência. */
export const REFERENCIA_ATE_EM_METROS = 3.5;

/** O modelo do mapa e o fim da chave do texto dele. */
export const REFERENCIAS_DO_MAPA: Readonly<Record<string, string>> = {
  'scenery/bench': 'bench',
  'scenery/newsstand': 'newsstand',
  'scenery/car': 'car',
  'scenery/planter': 'planter',
  'scenery/bicycle': 'bicycle',
  'scenery/lamp-post': 'lampPost',
  'scenery/tree': 'tree',
  'scenery/vacuum-truck': 'truck',
  'stations/dumpster': 'dumpster',
  'stations/shop': 'shop',
  'stations/shelf': 'shelf',
  'props/phone-booth': 'phoneBooth',
  'props/recycling-bins': 'bins',
  'props/mailbox': 'mailbox',
  'props/bus-stop': 'busStop',
  'props/hydrant': 'hydrant',
  'props/popcorn-cart': 'popcornCart',
  'props/cafe-table': 'cafeTable',
  'props/planter-square': 'planter',
  'props/street-sign': 'sign',
  'props/palm': 'palm',
  'props/tree-large': 'tree',
  'props/flower-bed': 'planter',
  'props/bike-rack': 'bikeRack',
  'props/gazebo': 'gazebo',
  'props/slide': 'slide',
  'props/seesaw': 'seesaw',
  'props/picnic-table': 'picnicTable',
  'props/chess-table': 'chessTable',
  'props/lamp-globe': 'lampPost',
};
