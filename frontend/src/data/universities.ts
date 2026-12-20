import type { Locale, Translations } from "../lib/locale";
import type { PublicProfile } from "./profiles";

export type ProgramDetails = {
	tuition?: string;
	duration?: string;
	language?: string;
	entranceExam?: string;
	pros?: string[];
	cons?: string[];
	verifiedInsight?: { text: string; source: string; url: string };
};

type AcademicField =
	keyof Translations<"programDetail">["programDetail"]["fields"];

export type FacultyProgram = {
	field?: AcademicField;
	ects?: number;
	details?: Partial<Record<Locale, ProgramDetails>>;
	id: string;
	slug: string;
	name: { en: string; bs: string };
};

export type Faculty = {
	field?: AcademicField;
	id: string;
	name: { en: string; bs: string };
	tabLabel: { en: string; bs: string };
	programs: FacultyProgram[];
};

export type ForumReply = {
	id: string;
	author: string;
	username?: string;
	date?: string;
	role: PublicProfile["role"];
	content: { en: string; bs: string };
	nestedReplies?: ForumReply[];
};

export type ForumThread = {
	id: string;
	author: string;
	username?: string;
	date?: string;
	role: PublicProfile["role"];
	title: { en: string; bs: string };
	replies: ForumReply[];
};

export type University = {
	slug: string;
	type: "public" | "private";
	name: { en: string; bs: string };
	fullName: { en: string; bs: string };
	location: { en: string; bs: string };
	accreditation: { en: string; bs: string };
	faculties: Faculty[];
	forumThreads: ForumThread[];
};

export const universitiesData: University[] = [
	{
		slug: "unsa",
		type: "public",
		name: { en: "UNSA", bs: "UNSA" },
		fullName: {
			en: "University of Sarajevo",
			bs: "Univerzitet u Sarajevu",
		},
		location: {
			en: "Sarajevo · [campus address]",
			bs: "Sarajevo · [adresa kampusa]",
		},
		accreditation: {
			en: "[Accreditation status & source]",
			bs: "[Status i izvor akreditacije]",
		},
		faculties: [
			{
				id: "etf",
				field: "technical",
				tabLabel: { en: "ETF", bs: "ETF" },
				name: {
					en: "Faculty of Electrical Engineering",
					bs: "Elektrotehnički fakultet",
				},
				programs: [
					{
						id: "razvoj-softvera",
						slug: "razvoj-softvera",
						name: { en: "Software Development", bs: "Razvoj softvera" },
					},
					{
						id: "telekomunikacije",
						slug: "telekomunikacije",
						name: { en: "Telecommunications", bs: "Telekomunikacije" },
					},
					{
						id: "elektroenergetika",
						slug: "elektroenergetika",
						name: { en: "Electric Power Engineering", bs: "Elektroenergetika" },
					},
					{
						id: "automatika-i-elektronika",
						slug: "automatika-i-elektronika",
						name: {
							en: "Automation and Electronics",
							bs: "Automatika i elektronika",
						},
					},
					{
						id: "racunarstvo-i-informatika",
						slug: "racunarstvo-i-informatika",
						name: {
							en: "Computing and Informatics",
							bs: "Računarstvo i informatika",
						},
					},
				],
			},
			{
				id: "alu",
				field: "arts",
				tabLabel: { en: "ALU", bs: "ALU" },
				name: {
					en: "Academy of Fine Arts",
					bs: "Akademija likovnih umjetnosti",
				},
				programs: [
					{
						id: "konzervacija-i-restauracija",
						slug: "konzervacija-i-restauracija",
						name: {
							en: "Conservation and Restoration",
							bs: "Konzervacija i restauracija",
						},
					},
					{
						id: "nastavnicki-odsjek",
						slug: "nastavnicki-odsjek",
						name: { en: "Teaching Department", bs: "Nastavnički odsjek" },
					},
					{
						id: "produkt-dizajn",
						slug: "produkt-dizajn",
						name: { en: "Product Design", bs: "Produkt dizajn" },
					},
					{
						id: "graficki-dizajn",
						slug: "graficki-dizajn",
						name: { en: "Graphic Design", bs: "Grafički dizajn" },
					},
					{
						id: "grafika",
						slug: "grafika",
						name: { en: "Printmaking", bs: "Grafika" },
					},
					{
						id: "kiparstvo",
						slug: "kiparstvo",
						name: { en: "Sculpture", bs: "Kiparstvo" },
					},
					{
						id: "slikarstvo",
						slug: "slikarstvo",
						name: { en: "Painting", bs: "Slikarstvo" },
					},
				],
			},
			{
				id: "efsa",
				field: "social",
				tabLabel: { en: "EFSA", bs: "EFSA" },
				name: {
					en: "School of Economics and Business",
					bs: "Ekonomski fakultet",
				},
				programs: [
					{
						id: "sarajevo-business-school",
						slug: "sarajevo-business-school",
						name: {
							en: "Sarajevo Business School",
							bs: "Sarajevo Business School",
						},
					},
					{
						id: "visoka-poslovna-skola",
						slug: "visoka-poslovna-skola",
						name: { en: "Higher Business School", bs: "Visoka poslovna škola" },
					},
					{
						id: "menadzment-na-engleskom-jeziku",
						slug: "menadzment-na-engleskom-jeziku",
						name: {
							en: "Management in English",
							bs: "Menadžment na engleskom jeziku",
						},
					},
					{
						id: "menadzment",
						slug: "menadzment",
						name: { en: "Management", bs: "Menadžment" },
					},
					{
						id: "ekonomija",
						slug: "ekonomija",
						name: { en: "Economics", bs: "Ekonomija" },
					},
				],
			},
			{
				id: "pravo",
				field: "social",
				tabLabel: { en: "Law", bs: "Pravo" },
				name: {
					en: "Faculty of Law",
					bs: "Pravni fakultet",
				},
				programs: [
					{
						id: "pravo",
						slug: "pravo",
						name: { en: "Law", bs: "Pravo" },
					},
				],
			},
		],
		forumThreads: [
			{
				id: "thread-1",
				author: "Ema K.",
				username: "emak",
				date: "2026-11-28",
				role: "highSchool",
				title: {
					en: "What should I ask during my campus visit?",
					bs: "Šta da pitam tokom posjete kampusu?",
				},
				replies: [
					{
						id: "reply-1",
						author: "Adnan H.",
						username: "adnanh",
						date: "2026-12-09",
						role: "university",
						content: {
							en: "Ask students how much time they have for practical assignments.",
							bs: "Pitaj studente koliko vremena imaju za praktične zadatke.",
						},
						nestedReplies: [
							{
								id: "reply-1-1",
								author: "Lejla B.",
								username: "lejlabb",
								date: "2026-12-10",
								role: "expert",
								content: {
									en: "That's especially important for lab work at ETF!",
									bs: "To je posebno važno za laboratorijske vježbe na ETF-u!",
								},
							},
							{
								id: "reply-1-2",
								author: "Tarik D.",
								role: "university",
								content: {
									en: "Yes! Also ask about access to equipment after hours.",
									bs: "Da! Također pitajte za pristup opremi van radnog vremena.",
								},
							},
						],
					},
					{
						id: "reply-2",
						author: "Nina M.",
						username: "ninamaric",
						date: "2026-12-02",
						role: "alumni",
						content: {
							en: "It helped me to ask what a typical week looks like.",
							bs: "Meni je pomoglo da pitam kako izgleda tipična sedmica na studiju.",
						},
					},
				],
			},
			{
				id: "thread-2",
				author: "Amar S.",
				date: "2026-12-02",
				role: "highSchool",
				title: {
					en: "How to prepare for the first semester?",
					bs: "Kako se pripremiti za prvi semestar?",
				},
				replies: [
					{
						id: "reply-3",
						username: "lejlabb",
						date: "2026-12-03",
						author: "Lejla B.",
						role: "expert",
						content: {
							en: "Try a small programming exercise each week. Keep notes on what you find difficult.",
							bs: "Svake sedmice uradite malu vježbu iz programiranja. Zapišite šta vam je teško.",
						},
					},
				],
			},
		],
	},
	{
		slug: "ius",
		type: "private",
		name: { en: "IUS", bs: "IUS" },
		fullName: {
			en: "International University of Sarajevo",
			bs: "Internacionalni univerzitet u Sarajevu",
		},
		location: {
			en: "Ilidža, Sarajevo",
			bs: "Ilidža, Sarajevo",
		},
		accreditation: {
			en: "[Accreditation status & source]",
			bs: "[Status i izvor akreditacije]",
		},
		faculties: [
			{
				id: "fens",
				field: "technical",
				tabLabel: { en: "FENS", bs: "FENS" },
				name: {
					en: "Faculty of Engineering and Natural Sciences",
					bs: "Fakultet prirodnih i tehničkih nauka",
				},
				programs: [
					{
						id: "umjetna-inteligencija-i-inzinjering-podataka",
						slug: "umjetna-inteligencija-i-inzinjering-podataka",
						name: {
							en: "Artificial Intelligence and Data Engineering",
							bs: "Umjetna inteligencija i inžinjering podataka",
						},
					},
					{
						id: "softverski-inzinjering",
						slug: "softverski-inzinjering",
						name: {
							en: "Software Engineering",
							bs: "Softverski inžinjering",
						},
					},
					{
						id: "masinstvo",
						slug: "masinstvo",
						name: { en: "Mechanical Engineering", bs: "Mašinstvo" },
					},
					{
						id: "genetika-i-bioinzinjering",
						slug: "genetika-i-bioinzinjering",
						name: {
							en: "Genetics and Bioengineering",
							bs: "Genetika i bioinžinjering",
						},
					},
					{
						id: "elektrotehnika-i-elektronika",
						slug: "elektrotehnika-i-elektronika",
						name: {
							en: "Electrical and Electronics Engineering",
							bs: "Elektrotehnika i elektronika",
						},
					},
					{
						id: "racunarske-nauke-i-inzinjering",
						slug: "racunarske-nauke-i-inzinjering",
						name: {
							en: "Computer Science and Engineering",
							bs: "Računarske nauke i inžinjering",
						},
					},
					{
						id: "arhitektura",
						slug: "arhitektura",
						name: { en: "Architecture", bs: "Arhitektura" },
					},
				],
			},
			{
				id: "fass",
				field: "social",
				tabLabel: { en: "FASS", bs: "FASS" },
				name: {
					en: "Faculty of Arts and Social Sciences",
					bs: "Fakultet umjetnosti i društvenih nauka",
				},
				programs: [
					{
						id: "kulturoloske-studije",
						field: "humanities",
						slug: "kulturoloske-studije",
						name: { en: "Cultural Studies", bs: "Kulturološke studije" },
					},
					{
						id: "mediji-i-komunikacija",
						slug: "mediji-i-komunikacija",
						name: {
							en: "Media and Communication",
							bs: "Mediji i komunikacija",
						},
					},
					{
						id: "engleski-jezik-i-knjizevnost",
						field: "humanities",
						slug: "engleski-jezik-i-knjizevnost",
						name: {
							en: "English Language and Literature",
							bs: "Engleski jezik i književnost",
						},
					},
					{
						id: "psihologija",
						slug: "psihologija",
						name: { en: "Psychology", bs: "Psihologija" },
					},
					{
						id: "vizualne-umjetnosti-i-dizajn-vizualnih-komunikacija-vacd",
						field: "arts",
						slug: "vizualne-umjetnosti-i-dizajn-vizualnih-komunikacija-vacd",
						name: {
							en: "Visual Arts and Visual Communication Design (VACD)",
							bs: "Vizualne umjetnosti i dizajn vizualnih komunikacija (VACD)",
						},
					},
				],
			},
			{
				id: "law",
				field: "social",
				tabLabel: { en: "LAW", bs: "LAW" },
				name: {
					en: "Faculty of Law",
					bs: "Pravni fakultet",
				},
				programs: [
					{
						id: "opce-pravo",
						slug: "opce-pravo",
						name: { en: "General Law", bs: "Opće pravo" },
					},
				],
			},
			{
				id: "fba",
				field: "social",
				tabLabel: { en: "FBA", bs: "FBA" },
				name: {
					en: "Faculty of Business and Administration",
					bs: "Fakultet menadžmenta i javne uprave",
				},
				programs: [
					{
						id: "politicke-nauke-i-medunarodni-odnosi",
						slug: "politicke-nauke-i-medunarodni-odnosi",
						name: {
							en: "Political Science and International Relations",
							bs: "Političke nauke i međunarodni odnosi",
						},
					},
					{
						id: "menadzment",
						slug: "menadzment",
						name: { en: "Management", bs: "Menadžment" },
					},
					{
						id: "medunarodno-poslovanje-i-finansije",
						slug: "medunarodno-poslovanje-i-finansije",
						name: {
							en: "International Business and Finance",
							bs: "Međunarodno poslovanje i finansije",
						},
					},
					{
						id: "ekonomija",
						slug: "ekonomija",
						name: { en: "Economics", bs: "Ekonomija" },
					},
				],
			},
			{
				id: "fedu",
				field: "education",
				tabLabel: { en: "FEDU", bs: "FEDU" },
				name: {
					en: "Faculty of Education",
					bs: "Edukacijski fakultet",
				},
				programs: [
					{
						id: "turski-jezik-i-knjizevnost-nastavnicki-smjer",
						slug: "turski-jezik-i-knjizevnost-nastavnicki-smjer",
						name: {
							en: "Turkish Language and Literature - Teaching",
							bs: "Turski jezik i književnost – nastavnički smjer",
						},
					},
					{
						id: "engleski-jezik-i-knjizevnost-nastavnicki-smjer",
						slug: "engleski-jezik-i-knjizevnost-nastavnicki-smjer",
						name: {
							en: "English Language and Literature - Teaching",
							bs: "Engleski jezik i književnost – nastavnički smjer",
						},
					},
				],
			},
			{
				id: "fms",
				field: "health",
				tabLabel: { en: "FMS", bs: "FMS" },
				name: {
					en: "Faculty of Health Sciences",
					bs: "Fakultet medicinskih nauka",
				},
				programs: [
					{
						id: "medicina",
						slug: "medicina",
						name: { en: "Medicine", bs: "Medicina" },
					},
				],
			},
		],
		forumThreads: [
			{
				id: "entrance",
				author: "Ema K.",
				username: "emak",
				role: "highSchool",
				date: "2026-12-08",
				title: {
					en: "How did you prepare for the entrance exam?",
					bs: "Kako ste se pripremali za prijemni ispit?",
				},
				replies: [
					{
						id: "past",
						username: "adnanh",
						author: "Adnan H.",
						role: "university",
						date: "2026-12-09",
						content: {
							en: "I started with past papers and timed myself once a week.",
							bs: "Počeo sam sa starim ispitima i jednom sedmično mjerio vrijeme.",
						},
					},
					{
						id: "review",
						username: "lejlabb",
						author: "Lejla B.",
						role: "expert",
						date: "2026-12-10",
						content: {
							en: "Review the questions you missed with a friend.",
							bs: "S prijateljem pregledajte pitanja na koja ste pogrešno odgovorili.",
						},
					},
				],
			},
			{
				id: "projects",
				username: "lejlabb",
				author: "Lejla B.",
				role: "expert",
				date: "2026-12-08",
				title: {
					en: "What would you like to build in your first semester?",
					bs: "Šta biste željeli napraviti u prvom semestru?",
				},
				replies: [
					{
						id: "map",
						username: "adnanh",
						author: "Adnan H.",
						role: "university",
						date: "2026-12-09",
						content: {
							en: "A live map of free study rooms would save me a lot of time.",
							bs: "Mapa slobodnih učionica u stvarnom vremenu bi mi uštedjela mnogo vremena.",
						},
					},
				],
			},
			{
				id: "portfolio",
				username: "ninamaric",
				author: "Nina M.",
				role: "alumni",
				date: "2026-11-28",
				title: {
					en: "What should you include in a portfolio?",
					bs: "Šta treba uključiti u portfolio?",
				},
				replies: [],
			},
		],
	},
	{
		slug: "ssst",
		type: "private",
		name: { en: "SSST", bs: "SSST" },
		fullName: {
			en: "Sarajevo School of Science and Technology",
			bs: "Sarajevo School of Science and Technology",
		},
		location: {
			en: "Ilidža, Sarajevo",
			bs: "Ilidža, Sarajevo",
		},
		accreditation: {
			en: "[Accreditation status & source]",
			bs: "[Status i izvor akreditacije]",
		},
		faculties: [
			{
				id: "medicina",
				field: "health",
				tabLabel: { en: "Medicine", bs: "Medicina" },
				name: {
					en: "Sarajevo Medical School",
					bs: "Sarajevo Medical School",
				},
				programs: [
					{
						id: "zdravstvena-njega",
						slug: "zdravstvena-njega",
						name: { en: "Nursing", bs: "Zdravstvena njega" },
					},
					{
						id: "fizioterapija",
						slug: "fizioterapija",
						name: { en: "Physiotherapy", bs: "Fizioterapija" },
					},
					{
						id: "farmacija",
						slug: "farmacija",
						name: { en: "Pharmacy", bs: "Farmacija" },
					},
					{
						id: "stomatologija",
						slug: "stomatologija",
						name: { en: "Dentistry", bs: "Stomatologija" },
					},
					{
						id: "medicina",
						slug: "medicina",
						name: { en: "Medicine", bs: "Medicina" },
					},
				],
			},
			{
				id: "racunarstvo",
				field: "technical",
				tabLabel: { en: "Computer Science", bs: "Računarstvo" },
				name: {
					en: "Faculty of Computer Science",
					bs: "Fakultet računarskih nauka",
				},
				programs: [
					{
						id: "dizajn-i-razvoj-videoigara",
						slug: "dizajn-i-razvoj-videoigara",
						name: {
							en: "Game Design and Development",
							bs: "Dizajn i razvoj videoigara",
						},
					},
					{
						id: "racunarske-nauke",
						slug: "racunarske-nauke",
						name: { en: "Computer Science", bs: "Računarske nauke" },
					},
				],
			},
			{
				id: "ekonomija",
				field: "social",
				tabLabel: { en: "Economics", bs: "Ekonomija" },
				name: {
					en: "Economics and Management",
					bs: "Ekonomski fakultet",
				},
				programs: [
					{
						id: "ekonomija",
						slug: "ekonomija",
						name: { en: "Economics", bs: "Ekonomija" },
					},
				],
			},
			{
				id: "politologija",
				field: "social",
				tabLabel: { en: "Political Science", bs: "Politologija" },
				name: {
					en: "Political Science and International Relations",
					bs: "Političke nauke i međunarodni odnosi",
				},
				programs: [
					{
						id: "politicke-nauke-i-medunarodni-odnosi",
						slug: "politicke-nauke-i-medunarodni-odnosi",
						name: {
							en: "Political Science and International Relations",
							bs: "Političke nauke i međunarodni odnosi",
						},
					},
				],
			},
		],
		forumThreads: [],
	},
	{
		slug: "ibu",
		type: "private",
		name: { en: "IBU", bs: "IBU" },
		fullName: {
			en: "International Burch University",
			bs: "International Burch University",
		},
		location: {
			en: "Ilidža, Sarajevo",
			bs: "Ilidža, Sarajevo",
		},
		accreditation: {
			en: "[Accreditation status & source]",
			bs: "[Status i izvor akreditacije]",
		},
		faculties: [
			{
				id: "inzenjerstvo",
				field: "technical",
				tabLabel: { en: "Engineering", bs: "Inženjerstvo" },
				name: {
					en: "Faculty of Engineering, Natural and Medical Sciences",
					bs: "Fakultet inženjerstva, prirodnih i medicinskih nauka",
				},
				programs: [
					{
						id: "stomatologija",
						field: "health",
						slug: "stomatologija",
						name: { en: "Dentistry", bs: "Stomatologija" },
					},
					{
						id: "gradevinarstvo",
						slug: "gradevinarstvo",
						name: { en: "Civil Engineering", bs: "Građevinarstvo" },
					},
					{
						id: "arhitektura",
						slug: "arhitektura",
						name: { en: "Architecture", bs: "Arhitektura" },
					},
					{
						id: "genetika-i-bioinzenjering",
						slug: "genetika-i-bioinzenjering",
						name: {
							en: "Genetics and Bioengineering",
							bs: "Genetika i bioinženjering",
						},
					},
					{
						id: "elektrotehnika-i-elektronika",
						slug: "elektrotehnika-i-elektronika",
						name: {
							en: "Electrical and Electronics Engineering",
							bs: "Elektrotehnika i elektronika",
						},
					},
					{
						id: "informacione-tehnologije",
						slug: "informacione-tehnologije",
						name: {
							en: "Information Technologies",
							bs: "Informacione tehnologije",
						},
					},
				],
			},
			{
				id: "ekonomija",
				field: "social",
				tabLabel: { en: "Economics", bs: "Ekonomija" },
				name: {
					en: "Faculty of Economics and Social Sciences",
					bs: "Fakultet ekonomskih i društvenih nauka",
				},
				programs: [
					{
						id: "medunarodni-odnosi-i-evropske-studije",
						slug: "medunarodni-odnosi-i-evropske-studije",
						name: {
							en: "International Relations and European Studies",
							bs: "Međunarodni odnosi i evropske studije",
						},
					},
					{
						id: "menadzment",
						slug: "menadzment",
						name: { en: "Management", bs: "Menadžment" },
					},
					{
						id: "ekonomija-i-finansije",
						slug: "ekonomija-i-finansije",
						name: {
							en: "Economics and Finance",
							bs: "Ekonomija i finansije",
						},
					},
				],
			},
			{
				id: "humanistika",
				field: "arts",
				tabLabel: { en: "Humanities", bs: "Humanistika" },
				name: {
					en: "Faculty of Education and Humanities",
					bs: "Fakultet za edukaciju i humanističke nauke",
				},
				programs: [
					{
						id: "filmska-i-video-produkcija",
						slug: "filmska-i-video-produkcija",
						name: {
							en: "Film and Video Production",
							bs: "Filmska i video produkcija",
						},
					},
					{
						id: "digitalne-komunikacije-i-odnosi-s-javnoscu",
						field: "social",
						slug: "digitalne-komunikacije-i-odnosi-s-javnoscu",
						name: {
							en: "Digital Communications and Public Relations",
							bs: "Digitalne komunikacije i odnosi s javnošću",
						},
					},
					{
						id: "graficki-dizajn-i-multimedija",
						slug: "graficki-dizajn-i-multimedija",
						name: {
							en: "Graphic Design and Multimedia",
							bs: "Grafički dizajn i multimedija",
						},
					},
				],
			},
		],
		forumThreads: [],
	},
];

export function getUniversityBySlug(slug: string): University | undefined {
	return universitiesData.find((u) => u.slug === slug);
}
