import React, { useMemo, useState } from "react";
import {
  ChakraProvider,
  Box,
  Container,
  Flex,
  HStack,
  VStack,
  SimpleGrid,
  GridItem,
  Heading,
  Text,
  Avatar,
  Badge,
  Button,
  IconButton,
  Link,
  Divider,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Input,
  useColorMode,
  useColorModeValue,
  Tag,
  TagLeftIcon,
  TagLabel,
  Spacer,
  Tooltip,
} from "@chakra-ui/react";
import { MoonIcon, SunIcon, ChevronLeftIcon, ChevronRightIcon } from "@chakra-ui/icons";
import Sidebar from "../../components_times/sidebarTimes/SidebarTimes";


export interface User {
  id: string;
  username: string;
  avatarUrl?: string;
}

export interface ForumCategory {
  id: string;
  title: string;
  description: string;
  topicsCount: number;
  postsCount: number;
  lastPost?: {
    topicId: string;
    topicTitle: string;
    author: string;
    time: string; 
  };
}

export interface Topic {
  id: string;
  categoryId: string;
  title: string;
  author: string;
  createdAt: string; 
  repliesCount: number;
  tags?: string[];
}



const mockCategories: ForumCategory[] = [
  {
    id: "news",
    title: "Notícias e Anúncios",
    description: "Atualizações, comunicados oficiais e novidades da comunidade.",
    topicsCount: 231,
    postsCount: 1520,
    lastPost: {
      topicId: "t100",
      topicTitle: "Atualização do fórum v2.3",
      author: "admin",
      time: "1 day ago",
    },
  },
  {
    id: "tutoriais",
    title: "Tutoriais & Guias",
    description: "Passo a passo, dicas e guias completos enviados pela comunidade.",
    topicsCount: 1540,
    postsCount: 10234,
    lastPost: {
      topicId: "t77",
      topicTitle: "Como otimizar seu PC para jogos",
      author: "Joao",
      time: "3 hours ago",
    },
  },
  {
    id: "downloads",
    title: "Downloads",
    description: "Arquivos, ferramentas e recursos compartilhados.",
    topicsCount: 980,
    postsCount: 20194,
    lastPost: {
      topicId: "t42",
      topicTitle: "Pack de overlays gratuitos",
      author: "gui_gfx",
      time: "8 minutes ago",
    },
  },
  {
    id: "offtopic",
    title: "Off-topic",
    description: "Conversa livre, memes e qualquer assunto fora do tema.",
    topicsCount: 3430,
    postsCount: 55390,
    lastPost: {
      topicId: "t11",
      topicTitle: "Mostre seu setup!",
      author: "sincs",
      time: "just now",
    },
  },
];

const mockRecentTopics: Topic[] = [
  {
    id: "t1",
    categoryId: "downloads",
    title: "Download The Sims 4 (atualizado)",
    author: "jotaFelix",
    createdAt: "13 hours ago",
    repliesCount: 42,
    tags: ["download", "pc"],
  },
  {
    id: "t2",
    categoryId: "tutoriais",
    title: "Codigos GTA 5",
    author: "Joao",
    createdAt: "2 hours ago",
    repliesCount: 7,
    tags: ["GTA5", "PS5"],
  },
  {
    id: "t3",
    categoryId: "news",
    title: "Lançamento do GTA 6",
    author: "admin",
    createdAt: "1 day ago",
    repliesCount: 12,
    tags: ["anúncio"],
  },
  {
    id: "t4",
    categoryId: "offtopic",
    title: "Mostre seu setup de jogos 2025",
    author: "sincs",
    createdAt: "just now",
    repliesCount: 128,
    tags: ["setup", "showcase"],
  },
];

const mockHighlights: Array<{
  id: string;
  title: string;
  excerpt: string;
  ctaLabel: string;
  topicId: string;
}> = [
  {
    id: "h1",
    title: "Destaque: Melhores jogos do mês ",
    excerpt: "Coleção novas.",
    ctaLabel: "Ver coleção",
    topicId: "t2",
  },
  {
    id: "h2",
    title: "Evento da comunidade neste mês",
    excerpt: "Batalha Online.",
    ctaLabel: "Saiba mais",
    topicId: "t3",
  },
  {
    id: "h3",
    title: "Thread: Mostre seu setup!",
    excerpt: "Inspire a galera e pegue ideias para o seu.",
    ctaLabel: "Participar",
    topicId: "t4",
  },
];


const Shell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const bg = useColorModeValue("gray.50", "gray.900");
  return (
    <Box minH="100vh" bg={bg}>
      {children}
    </Box>
  );
};

const Header: React.FC<{ user?: User }> = ({ user }) => {
  const { colorMode, toggleColorMode } = useColorMode();
  const bg = useColorModeValue("white", "blue.60");
  const border = useColorModeValue("gray.200", "whiteAlpha.300");

  return (
    <Box as="header" bg={bg} borderBottomWidth="1px" borderColor={border} marginTop={20} position="sticky">
      <Container maxW="7xl" py={3}>
        <HStack spacing={4}>
          <Heading size="md">
            <Link href="#">Forum</Link>
          </Heading>
          <HStack spacing={3} display={{ base: "none", md: "flex" }}>
            <NavLink href="#">Fóruns</NavLink>
            <NavLink href="#">Downloads</NavLink>
            <NavLink href="#">Tutoriais</NavLink>
            <NavLink href="#">Atividade</NavLink>
          </HStack>
          <Spacer />
          <Input maxW="sm" placeholder="Pesquisar tópicos…" variant="filled" size="sm" padding={1}/>
          {/* <Tooltip label={colorMode === "light" ? "Modo escuro" : "Modo claro"}>
            <IconButton
              aria-label="toggle color mode"
              icon={colorMode === "light" ? <MoonIcon /> : <SunIcon />}
              onClick={toggleColorMode}
              variant="ghost"
            />
          </Tooltip> */}
          {/* {user ? (
            <HStack spacing={2}>
              <Avatar size="sm" name={user.username} src={user.avatarUrl} />
              <Text fontSize="sm">{user.username}</Text>
            </HStack>
          ) : (
            <HStack>
              <Button size="sm" variant="ghost">Entrar</Button>
              <Button size="sm" colorScheme="blue">Registrar</Button>
            </HStack>
          )} */}
        </HStack>
      </Container>
    </Box>
  );
};

const NavLink: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
  <Link href={href} fontSize="sm" opacity={0.9} _hover={{ opacity: 1 }}>
    {children}
  </Link>
);


const HighlightsCarousel: React.FC<{ items: typeof mockHighlights }> = ({ items }) => {
  const [index, setIndex] = useState(0);
  const active = items[index];
  const cardBg = useColorModeValue("white", "blue.700");
  const border = useColorModeValue("white", "whiteAlpha.300");

  const next = () => setIndex((i) => (i + 1) % items.length);
  const prev = () => setIndex((i) => (i - 1 + items.length) % items.length);

  return (
    <Box>
      <Flex align="center" gap={3}>
        <IconButton aria-label="prev" icon={<ChevronLeftIcon />} onClick={prev} variant="outline" />
        <Box flex={1} borderWidth="1px" borderColor={border} bg={cardBg} rounded="2xl" p={6}>
          <HStack mb={2}>
            <Badge colorScheme="purple">Destaque</Badge>
            <Text fontSize="xs" opacity={0.7}>
              {index + 1} / {items.length}
            </Text>
          </HStack>
          <Heading size="md" mb={2}>{active.title}</Heading>
          <Text mb={4} opacity={0.9}>{active.excerpt}</Text>
          <Button as={Link} href={`#topic-${active.topicId}`} colorScheme="purple" size="sm">
            {active.ctaLabel}
          </Button>
        </Box>
        <IconButton aria-label="next" icon={<ChevronRightIcon />} onClick={next} variant="outline" />
      </Flex>
    </Box>
  );
};


const RecentTopicsList: React.FC<{ topics: Topic[]; categories: ForumCategory[] }> = ({ topics, categories }) => {
  const cardBg = useColorModeValue("white", "blue.700");
  const border = useColorModeValue("gray.200", "whiteAlpha.300");

  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  return (
    <Box borderWidth="1px" borderColor={border} bg={cardBg} rounded="2xl" overflow="hidden">
      <Flex px={5} py={3} align="center">
        <Heading as="h2" size="md">Tópicos recentes</Heading>
        <Spacer />
        <Button variant="ghost" size="sm">Ver todos</Button>
      </Flex>
      <Divider />
      <VStack align="stretch" spacing={0}>
        {topics.map((t, idx) => {
          const cat = categoryMap.get(t.categoryId);
          return (
            <Box key={t.id} id={`topic-${t.id}`} px={5} py={4} _notLast={{ borderBottomWidth: "1px", borderColor: border }}>
              <HStack align="start" spacing={4}>
                <Avatar name={t.author} size="sm" />
                <Box flex={1}>
                  <HStack wrap="wrap" spacing={2}>
                    <Link href={`#topic-${t.id}`} fontWeight={600}>
                      {t.title}
                    </Link>
                    {t.tags?.map((tag) => (
                      <Tag key={tag} size="sm" variant="subtle" colorScheme="blue">
                        <TagLeftIcon as={() => null as any} />
                        <TagLabel>#{tag}</TagLabel>
                      </Tag>
                    ))}
                  </HStack>
                  <HStack spacing={2} fontSize="sm" opacity={0.8} mt={1}>
                    <Text>por {t.author}</Text>
                    <Text>•</Text>
                    <Text>{t.createdAt}</Text>
                    {cat && (
                      <>
                        <Text>•</Text>
                        <Badge>{cat.title}</Badge>
                      </>
                    )}
                  </HStack>
                </Box>
                <Badge rounded="md" px={2} py={1} colorScheme="green">
                  {t.repliesCount} respostas
                </Badge>
              </HStack>
            </Box>
          );
        })}
      </VStack>
    </Box>
  );
};


const CategoryList: React.FC<{ categories: ForumCategory[] }> = ({ categories }) => {
  const cardBg = useColorModeValue("white", "blue.700");
  const border = useColorModeValue("gray.200", "whiteAlpha.300");

  return (
    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={5}>
      {categories.map((c) => (
        <Box key={c.id} borderWidth="1px" borderColor={border} bg={cardBg} rounded="2xl" p={5}>
          <HStack align="start" spacing={4}>
            <Avatar name={c.title} />
            <Box flex={1}>
              <HStack justify="space-between" align="start">
                <VStack align="start" spacing={1}>
                  <Link href={`#cat-${c.id}`} fontWeight={700} fontSize="lg">
                    {c.title}
                  </Link>
                  <Text opacity={0.9}>{c.description}</Text>
                </VStack>
                <VStack align="end" spacing={1}>
                  <Stat textAlign="right">
                    <StatLabel>tópicos</StatLabel>
                    <StatNumber fontSize="md">{c.topicsCount.toLocaleString()}</StatNumber>
                  </Stat>
                  <Stat textAlign="right">
                    <StatLabel>posts</StatLabel>
                    <StatNumber fontSize="md">{c.postsCount.toLocaleString()}</StatNumber>
                  </Stat>
                </VStack>
              </HStack>
              {c.lastPost && (
                <Box mt={4} p={3} borderWidth="1px" borderColor={border} rounded="lg">
                  <HStack spacing={2} wrap="wrap">
                    <Text fontSize="sm" opacity={0.8}>Último post:</Text>
                    <Link href={`#topic-${c.lastPost.topicId}`} fontSize="sm" fontWeight={600}>
                      {c.lastPost.topicTitle}
                    </Link>
                    <Text fontSize="sm" opacity={0.8}>por {c.lastPost.author}</Text>
                    <Text fontSize="sm" opacity={0.6}>• {c.lastPost.time}</Text>
                  </HStack>
                </Box>
              )}
            </Box>
          </HStack>
        </Box>
      ))}
    </SimpleGrid>
  );
};


const FooterStats: React.FC<{
  totalTopics: number;
  totalPosts: number;
  totalUsers: number;
  onlineNow: number;
}> = ({ totalTopics, totalPosts, totalUsers, onlineNow }) => {
  const cardBg = useColorModeValue("white", "blue.700");
  const border = useColorModeValue("gray.200", "whiteAlpha.300");
  return (
    <Box borderWidth="1px" borderColor={border} bg={cardBg} rounded="2xl" p={5}>
      <SimpleGrid columns={{ base: 2, md: 4 }} spacing={5}>
        <Stat>
          <StatLabel>Tópicos</StatLabel>
          <StatNumber>{totalTopics.toLocaleString()}</StatNumber>
          <StatHelpText>últimas 24h: 58</StatHelpText>
        </Stat>
        <Stat>
          <StatLabel>Posts</StatLabel>
          <StatNumber>{totalPosts.toLocaleString()}</StatNumber>
          <StatHelpText>últimas 24h: 423</StatHelpText>
        </Stat>
        <Stat>
          <StatLabel>Membros</StatLabel>
          <StatNumber>{totalUsers.toLocaleString()}</StatNumber>
          <StatHelpText>novos hoje: 12</StatHelpText>
        </Stat>
        <Stat>
          <StatLabel>Online agora</StatLabel>
          <StatNumber>{onlineNow}</StatNumber>
          <StatHelpText>membros + visitantes</StatHelpText>
        </Stat>
      </SimpleGrid>
    </Box>
  );
};


const PageHeader: React.FC = () => (
  <VStack align="start" spacing={1} mb={4}>
    <Heading size="lg">Bem-vindo a Comunidade Avai Games.</Heading>
    <Text opacity={0.8}>Forum de noticias de jogos e muito mais.</Text>
  </VStack>
);

const ForumHome: React.FC = () => {
  return (
    <Container maxW="7xl" py={6} marginTop={0}>
      <PageHeader />
      <VStack align="stretch" spacing={6}>
        <HighlightsCarousel items={mockHighlights} />
        <RecentTopicsList topics={mockRecentTopics} categories={mockCategories} />
        <Heading as="h3" size="md" mt={2}>Categorias</Heading>
        <CategoryList categories={mockCategories} />
        <FooterStats
          totalTopics={mockCategories.reduce((acc, c) => acc + c.topicsCount, 0)}
          totalPosts={mockCategories.reduce((acc, c) => acc + c.postsCount, 0)}
          totalUsers={128_932}
          onlineNow={327}
        />
      </VStack>
    </Container>
  );
};


export default function ForumMockApp() {
  return (
    <ChakraProvider>
      <Shell>
        <Sidebar>
        <Header/>
        <ForumHome />
        </Sidebar>
      </Shell>
    </ChakraProvider>
  );
}
