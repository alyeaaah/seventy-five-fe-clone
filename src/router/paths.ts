import { route, stringParser } from "typesafe-routes";

export const paths = {
  landingPage: "/",
  administrator: {
    dashboard: "/admin",
    awarding: "/admin/awarding",
    awardingDetail: route(`/admin/awarding/:seasonUuid`, { seasonUuid: stringParser }, {}),
    awardingSummary: route(`/admin/awarding/:seasonUuid/summary`, { seasonUuid: stringParser }, {}),
    masterData: {
      categories: "/admin/master-data/categories",
      sponsors: "/admin/master-data/sponsors",
      courts: "/admin/master-data/courts",
      pointConfigForm: route(`/admin/master-data/point-configuration/form/:uuid`, {
        uuid: stringParser
      }, {}),
      pointConfig: "/admin/master-data/point-configuration/index",
      levels: "/admin/master-data/levels",
      leagues: "/admin/master-data/leagues",
      tags: "/admin/master-data/tags",
      referee: "/admin/master-data/referee",
      kudos: "/admin/master-data/kudos",
    },
    courts: {
      new: `/admin/courts/new`,
      edit: route(`/admin/courts/edit/:court`, {
        court: stringParser
      }, {}),
      index: "/admin/courts", 
    },
    players: {
      new: `/admin/players/new`,
      edit: route(`/admin/players/edit/:player`, {
        player: stringParser
      }, {}),
      detail: route(`/admin/players/detail/:player`, {
        player: stringParser
      }, {}),
      index: "/admin/players", 
    },
    tournaments: {
      new: {
        brackets: route(`/admin/tournaments/new/brackets/:id`, {
          id: stringParser
        }, {}),
        group: route(`/admin/tournaments/new/group/:id`, {
          id: stringParser
        }, {}),
        points: route(`/admin/tournaments/new/points/:id`, {
          id: stringParser
        }, {}),
        players: route(`/admin/tournaments/new/players/:id`, {
          id: stringParser
        }, {}),
        done: route(`/admin/tournaments/new/done/:id`, {
          id: stringParser
        }, {}),
        index: "/admin/tournaments/new"
      },
      detail: route(`/admin/tournaments/detail/:id/:tab?`, {
        id: stringParser,
        tab: stringParser
      }, {}),
      match: route(`/admin/tournaments/match/:matchUuid`, {
        matchUuid: stringParser,
      }, {}),
      edit: route(`/admin/tournaments/edit/:tournament`, {
        tournament: stringParser
      }, {}),
      index: "/admin/tournaments", 
    },
    tournamentEvents: {
      new: "/admin/tournaments/events/new",
      edit: route(`/admin/tournaments/events/edit/:id`, {
        id: stringParser
      }, {}),
      detail: route(`/admin/tournaments/events/detail/:id`, {
        id: stringParser
      }, {}),
      index: "/admin/tournaments/events",
    },
    customMatch: {
      index: "/admin/custom-match",
      new: "/admin/custom-match/new",
      edit: route(`/admin/custom-match/edit/:customMatchUuid`, {
        customMatchUuid: stringParser
      }, {}),
      friendlyMatch: {
        new: "/admin/custom-match/friendly-match/new",
        edit: {
          points: route(`/admin/custom-match/friendly-match/edit/points/:friendlyMatchUuid`, {
            friendlyMatchUuid: stringParser
          }, {}),
          schedule: route(`/admin/custom-match/friendly-match/edit/schedule/:friendlyMatchUuid`, {
            friendlyMatchUuid: stringParser
          }, {}),
          players: route(`/admin/custom-match/friendly-match/edit/players/:friendlyMatchUuid`, {
            friendlyMatchUuid: stringParser
          }, {}),
          index:route(`/admin/custom-match/friendly-match/edit/:friendlyMatchUuid`, {
            friendlyMatchUuid: stringParser
          }, {}),
        },
        detail: route(`/admin/custom-match/friendly-match/:friendlyMatchUuid`, {
          friendlyMatchUuid: stringParser
        }, {}),
        index: "/admin/custom-match/friendly-match",
      },
      detail: route(`/admin/custom-match/detail/:matchUuid`, {
        matchUuid: stringParser
      }, {}),

    },
    galleries: {
      new: {
        index: "/admin/galleries/new"
      },
      detail: route(`/admin/galleries/detail/:id`, {
        id: stringParser
      }, {}),
      edit: route(`/admin/galleries/edit/:id`, {
        id: stringParser
      }, {}),
      index: "/admin/galleries", 
    },
    blog: {
      new: {
        index: "/admin/blog/new"
      },
      detail: route(`/admin/blog/detail/:id`, {
        id: stringParser
      }, {}),
      edit: route(`/admin/blog/edit/:id`, {
        id: stringParser
      }, {}),
      index: "/admin/blog", 
    },
    class: "/admin/class",
    merchandise: {
      new: "/admin/merchandise/new",
      detail: route(`/admin/merchandise/detail/:id`, {
        id: stringParser
      }, {}),
      edit: route(`/admin/merchandise/edit/:id`, {
        id: stringParser
      }, {}),
      index: "/admin/merchandise", 
    },
    orders: {
      detail: route(`/admin/orders/detail/:uuid`, {
        uuid: stringParser
      }, {}),
      index: route("/admin/orders/&:status?", {
        status: stringParser
      }, {}), 
    },
  },
  player: {
    home: "/player",
    awarding: route(`/player/awarding/:seasonUuid`, { seasonUuid: stringParser }, {}),
    referee: {
      index: route("/player/referee/&:codes?", {
        codes: stringParser
      },{}),
      match: route(`/player/referee/match/:matchUuid`, {
        matchUuid: stringParser
      }, {}),
    },
    matches: {
      detail: route(`/player/tournaments/detail/:id`, {
        id: stringParser
      }, {}),
      match: route(`/player/tournaments/match/:matchUuid`, {
        matchUuid: stringParser
      }, {}),
      tournament: route(`/player/tournaments/:tournamentId`, {
        tournamentId: stringParser
      }, {}),
      index: "/player/tournaments", 
    },
    orders: {
      index: "/player/matches", 
      detail: route(`/player/orders/detail/:uuid`, {
        uuid: stringParser
      }, {}),
    },
    profile: {
      edit: "/player/profile/edit", 
      index: "/player/profile", 
    },
  },
  tournament: {
    index: route(`/tournament/&:uuid?&:event?`, {
       uuid: stringParser,
       event: stringParser
    }, {}),
    participants: route(`/tournament/participants/:uuid`, {
       uuid: stringParser
    }, {}),
    match: route(`/tournament/match/:matchUuid`, {
      matchUuid: stringParser
    }, {}),
    standings: route(`/tournament/standings/&:league?`, {
       league: stringParser
    }, {}),
    fullscreen: route(`/tournament/fullscreen`, {}, {}),
  },
  challenger: {
    index: route(`/challenger/&:uuid?`, {
      uuid: stringParser
    }, {}),
    match: route(`/challenger/match/:matchUuid`, {
      matchUuid: stringParser
    }, {}),
    scoreboard: route(`/challenger/match/:matchUuid/scoreboard/&:variant?&:court?`, {
      matchUuid: stringParser,
      variant: stringParser,
      court: stringParser,
    }, {}),
  },
  merchandise: {
    index: route(`/merchandise/&:uuid?`, {
      uuid: stringParser
    }, {}),
    product: route(`/merchandise/product/:productUuid`, {
      productUuid: stringParser
    }, {}),
  },
  players: {
    info: route(`/players/:uuid`, {
      uuid: stringParser
    }, {}),
    index: '/player',
  },
  galleries: {
    index: "/galleries",
    detail: route(`/galleries/detail/:id/&:image?`, {
      id: stringParser,
      image: stringParser
    }, {}),
    tags: route(`/galleries/tags/:tag`, {
      tag: stringParser
    }, {}),
  },
  news: {
    index: "/news",
    detail: route(`/news/detail/:uuid`, {
      uuid: stringParser
    }, {}),
    tags: route(`/news/tags/:tag`, {
      tag: stringParser
    }, {}),
  },
  wallOfFame: {
    index: "/wall-of-fame",
    detail: route(`/wall-of-fame/detail/:uuid`, {
      uuid: stringParser
    }, {}),
  },
  partnership: {
    about: "/partnership/about",
    opportunities: "/partnership/opportunities",
  },
  standalone: {
    matches: route(`/all-matches/&:event?&:courts?&:dark?`, {
      event: stringParser,
      courts: stringParser,
      dark: stringParser
    }, {}),
  },
  shop: {
    index: "/shop",
    detail: route(`/shop/detail/:uuid`, {
      uuid: stringParser
    }, {}),
    tags: route(`/shop/tags/:tag`, {
      tag: stringParser
    }, {}),
    cart: "/shop/cart",
    checkout: "/shop/checkout",
  },
  register: route("/register/&:redirect?", {
    redirect: stringParser
  }, {}),
  error: "/error",
  login: route("/login/&:redirect?", {
    redirect: stringParser
  }, {}),
  matchFullscreen: route(`/match/fullscreen/:match`, {
    match: stringParser
  }, {}),
  forgotPassword: "/forgot-password",
  resetPassword: route("/reset-password", {}, {}),
} as const;
