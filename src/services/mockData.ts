import { Person } from "../models/Person";
import { Camera } from "../models/Camera";
import { Quote } from "../models/Quote";
import { HouseTask, Screening, TaskLocation } from "../models/House";
import { addDays, dayNumber, houseDate, nextScheduledDate } from "../lib/house";

export const mockPeople: Person[] = [
  {
    id: "ana",
    name: "Ana",
    dateOfBirth: "2000-05-15",
    color: "#ed7184",
    isHousemate: true,
  },
  {
    id: "bento",
    name: "Bento",
    dateOfBirth: "2001-08-22",
    color: "#97d8b7",
    isHousemate: true,
  },
  {
    id: "caio",
    name: "Caio",
    dateOfBirth: "1999-03-10",
    color: "#8caaff",
    isHousemate: true,
  },
  {
    id: "julia",
    name: "Júlia",
    dateOfBirth: "2000-11-30",
    color: "#d4b5f5",
    isHousemate: true,
  },
];
export const mockCameras: Camera[] = [
  ["entrada", "Entrada", "Portão principal", "online"],
  ["sala", "Sala de estar", "Área interna", "online"],
  ["cozinha", "Cozinha", "Área interna", "online"],
  ["quintal", "Quintal", "Área externa", "online"],
].map(([id, name, location, status]) => ({
  id,
  name,
  location,
  status: status as Camera["status"],
  streamUrl: `/demo/camera-${id}.svg`,
}));
export const mockQuotes: Quote[] = [
  {
    id: "q1",
    text: "A casa pode estar uma bagunça, mas o café tá em dia.",
    author: "Bento",
    date: "2026-09-12",
  },
  {
    id: "q2",
    text: "Só mais um filme. Amanhã a gente resolve o sono.",
    author: "Júlia",
    date: "2026-09-08",
  },
  {
    id: "q3",
    text: "Se tem gente na cozinha, ainda dá tempo de jantar.",
    author: "Ana",
    date: "2026-08-29",
  },
  {
    id: "q4",
    text: "Não é procrastinação, é o intervalo entre duas grandes ideias.",
    author: "Caio",
    date: "2026-08-21",
  },
  {
    id: "q5",
    text: "Quem apagou a luz? Eu tava lendo a legenda!",
    author: "Bento",
    date: "2026-08-17",
  },
  {
    id: "q6",
    text: "Morar junto é aprender que existem quatro jeitos de fazer arroz.",
    author: "Ana",
    date: "2026-08-11",
  },
];
export function seedTasks(today = houseDate()): HouseTask[] {
  const definitions = [
    {
      id: "kitchen",
      name: "Dar um trato na cozinha",
      area: TaskLocation.Kitchen,
      weekdays: [2, 5],
      offset: -2,
    },
    {
      id: "trash",
      name: "Colocar o lixo para fora",
      area: TaskLocation.House,
      weekdays: [1, 3, 5],
      offset: 0,
    },
    {
      id: "plants",
      name: "Regar as plantas",
      area: TaskLocation.Yard,
      weekdays: [3, 6],
      offset: 1,
    },
    {
      id: "living",
      name: "Limpar a sala",
      area: TaskLocation.LivingRoom,
      weekdays: [6],
      offset: 2,
    },
    {
      id: "bathroom",
      name: "Lavar os banheiros",
      area: TaskLocation.Bathrooms,
      weekdays: [7],
      offset: 3,
    },
  ];
  return definitions.map((item, index) => {
    let dueDate = addDays(today, item.offset);
    if (!item.weekdays.includes(dayNumber(dueDate))) {
      dueDate =
        item.offset < 0
          ? nextScheduledDate(addDays(today, -8), item.weekdays)
          : nextScheduledDate(addDays(dueDate, -1), item.weekdays);
    }
    return {
      id: item.id,
      name: item.name,
      area: item.area,
      assigneeId:
        index === 1 || index === 2
          ? null
          : mockPeople[index % mockPeople.length].id,
      recurrence: { kind: "weekly", weekdays: item.weekdays },
      status: "pending",
      dueDate,
      completions: [
        {
          id: `${item.id}-initial`,
          durationMinutes: null,
          scheduledDate: addDays(dueDate, -7),
          completedAt: `${addDays(dueDate, -7)}T18:00:00-03:00`,
          residentId: mockPeople[index % mockPeople.length].id,
        },
      ],
    };
  });
}
export function seedScreenings(today = houseDate()): Screening[] {
  return [
    {
      id: "s1",
      title: "Interestelar",
      year: 2014,
      genre: "Ficção científica",
      duration: 169,
      synopsis:
        "Uma equipe de exploradores viaja através de um buraco de minhoca em busca de um novo lar para a humanidade.",
      posterUrl: "/demo/poster-interstellar.svg",
      status: "upcoming",
      scheduledAt: `${addDays(today, 3)}T20:30:00-03:00`,
    },
    {
      id: "s2",
      title: "O Grande Hotel Budapeste",
      year: 2014,
      genre: "Comédia • Aventura",
      duration: 99,
      synopsis:
        "Uma aventura cheia de histórias, cores e encontros inesperados.",
      posterUrl: "/demo/poster-hotel.svg",
      status: "upcoming",
    },
    {
      id: "s3",
      title: "Tudo em Todo o Lugar ao Mesmo Tempo",
      year: 2022,
      genre: "Aventura",
      duration: 139,
      synopsis: "",
      posterUrl: "/demo/poster-everything.svg",
      status: "past",
      scheduledAt: `${addDays(today, -7)}T20:00:00-03:00`,
    },
    {
      id: "s4",
      title: "A Viagem de Chihiro",
      year: 2001,
      genre: "Animação",
      duration: 125,
      synopsis: "",
      posterUrl: "/demo/poster-chihiro.svg",
      status: "past",
      scheduledAt: `${addDays(today, -14)}T20:00:00-03:00`,
    },
    {
      id: "s5",
      title: "Parasita",
      year: 2019,
      genre: "Suspense",
      duration: 132,
      synopsis: "",
      posterUrl: "/demo/poster-parasite.svg",
      status: "past",
      scheduledAt: `${addDays(today, -21)}T20:00:00-03:00`,
    },
    {
      id: "s6",
      title: "O Show de Truman",
      year: 1998,
      genre: "Drama",
      duration: 103,
      synopsis: "",
      posterUrl: "/demo/poster-truman.svg",
      status: "past",
      scheduledAt: `${addDays(today, -28)}T20:00:00-03:00`,
    },
  ];
}
