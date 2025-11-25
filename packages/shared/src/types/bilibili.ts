// Bilibili 推荐内容相关类型
export interface BilibiliVideo {
  bvid: string
  title: string
  pic: string
  owner: {
    name: string
    face: string
  }
  stat: {
    view: number
    danmaku: number
    like: number
  }
  duration: string
  uri: string
}

export interface BilibiliRecommendResponse {
  code: number
  message: string
  data: {
    item: BilibiliVideo[]
  }
}
