import {
  Box,
  Button,
  Flex,
  Heading,
  Spinner,
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
  Tag,
  Text,
  VStack,
  useDisclosure,
  useColorModeValue,
  Link,
  Image,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../../components_times/sidebarTimes/SidebarTimes";
import { RegisterTeamModal } from "../../components_torneio/modalTorneio/criartorneio";
import { EditRegistrationModal } from "../../components_torneio/modalTorneio/editRegistrationModal";
import {
  FaClipboardList,
  FaCalendarAlt,
  FaFutbol,
  FaTrophy,
} from "react-icons/fa";

interface Registration {
  id: number;
  created_at: string;
  team_id: number;
  registered_at: string;
  approved: boolean;
  group_label: string;
  tournament_id: number;
}

interface Team {
  id: number;
  name: string;
  logo?: string; // URL da logo do time
}

interface Tournament {
  id: number;
  description: string;
  start_date: string;
  end_date: string;
}

interface Player {
  team_id: number;
  nickname: string;
}

interface Props {
  tournamentId: number;
}

export const TeamRegistrationPage = ({ tournamentId }: Props) => {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [teamsMap, setTeamsMap] = useState<Map<number, Team>>(new Map());
  const [nicknamesMap, setNicknamesMap] = useState<Map<number, string>>(new Map());
  const [tournamentName, setTournamentName] = useState<string | null>(null);
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedRegistration, setSelectedRegistration] = useState<Registration | null>(null);

  const { isOpen: isCreateOpen, onOpen: onCreateOpen, onClose: onCreateClose } = useDisclosure();
  const { isOpen: isEditOpen, onOpen: onEditOpen, onClose: onEditClose } = useDisclosure();

  const navLinks = [
  { label: "Inscrições", href: "/torneio", icon: FaClipboardList },
 { label: "Rodadas", href: `/torneio/rodadas/${tournamentId}`, icon: FaCalendarAlt },
  { label: "Partidas", href: `/torneio/partidas/${tournamentId}`, icon: FaFutbol },
  { label: "Classificação", href: `/torneio/classificacao/${tournamentId}`, icon: FaTrophy },
];

  const accent = "#00BFFF";
  const tableBg = useColorModeValue("#001f3f", "#002b5c");

  const apiKey =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q";
  const headers = {
    apikey: apiKey,
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [regsRes, teamsRes, tourRes, playersRes] = await Promise.all([
        axios.get<Registration[]>(
          `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/tournament_registrations?tournament_id=eq.${tournamentId}`,
          { headers }
        ),
        axios.get<Team[]>(`https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/teams`, { headers }),
        axios.get<Tournament[]>(
          `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/tournaments?id=eq.${tournamentId}`,
          { headers }
        ),
        axios.get<Player[]>(`https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/players`, { headers }),
      ]);

      setRegistrations(regsRes.data || []);

      const teamsMap = new Map<number, Team>();
      teamsRes.data.forEach((team) => teamsMap.set(team.id, team));
      setTeamsMap(teamsMap);

      const tournament = tourRes.data[0];
      setTournamentName(tournament?.description ?? null);
      setStartDate(tournament?.start_date ?? null);
      setEndDate(tournament?.end_date ?? null);

      const nickMap = new Map<number, string>();
      playersRes.data.forEach((player) => {
        if (player.team_id && player.nickname) {
          nickMap.set(player.team_id, player.nickname);
        }
      });
      setNicknamesMap(nickMap);
    } catch (err) {
      console.error("Erro ao buscar dados:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tournamentId) fetchData();
  }, [tournamentId]);

  const handleEditClick = (reg: Registration) => {
    setSelectedRegistration(reg);
    onEditOpen();
  };

  const handleSuccess = () => {
    fetchData();
  };

  const isTournamentActive =
    startDate && endDate ? new Date(startDate) <= new Date() && new Date(endDate) >= new Date() : false;

  return (
    <Sidebar>
      <Box
        py={6}
        px={{ base: 4, md: 8 }}
        bg="transparent"
        minH="100dvh"
        w="full"
        maxW="100%"
        color={accent}
        fontFamily="'Orbitron', sans-serif"
      >
        <Flex
          justify="space-between"
          align="center"
          mb={6}
          bg="blue.400"
          p={4}
          borderRadius="20px 20px 0 0"
          flexWrap="wrap"
          marginTop="50px"
          marginBottom="-10px"
        >
          <VStack align="start" spacing={1}>
            <Heading
              fontSize={{ base: "2xl", md: "4xl" }}
              letterSpacing="widest"
              fontWeight="extrabold"
              textTransform="uppercase"
              textShadow="2px 2px 4px rgba(240, 111, 111, 0.4)"
              color="white"
            >
              Torneio
            </Heading>
            {tournamentName && (
              <>
                <Text
                  fontSize={{ base: "xl", md: "2xl" }}
                  letterSpacing="widest"
                  fontWeight="extrabold"
                  textTransform="uppercase"
                  color="white"
                  textShadow="2px 2px 4px rgba(0, 0, 0, 0.4)"
                >
                  {tournamentName}
                </Text>
                {startDate && endDate && (
                  <Text fontSize="sm" color="whiteAlpha.800">
                    Status:{" "}
                    <Text as="span" color={isTournamentActive ? "green.300" : "red.300"} fontWeight="bold">
                      {isTournamentActive ? "Ativo" : "Inativo"}
                    </Text>{" "}
                    • {new Date(startDate).toLocaleDateString("pt-BR")} até{" "}
                    {new Date(endDate).toLocaleDateString("pt-BR")}
                  </Text>
                )}
              </>
            )}
          </VStack>

          <Button
            onClick={onCreateOpen}
            bg="yellow"
            color="#333"
            _hover={{ bg: "yellow.400" }}
            size="md"
            fontWeight="bold"
            boxShadow={`0 0 10px ${accent}aa`}
            mt={{ base: 4, md: 0 }}
          >
            Nova Inscrição
          </Button>
        </Flex>

      <Box
            w="full"
            bg="blue.700"
            display="flex"
            justifyContent="center"
            alignItems="center"
            flexWrap="wrap"
            textAlign="center"
            px={4}
            py={2}
            gap={4}
          >
            {navLinks.map(({ label, href, icon: Icon }, idx) => (
              <Link
                key={idx}
                href={href}
                fontSize="md"
                px={6}
                py={2}
                fontWeight="semibold"
                color="white"
                display="flex"
                alignItems="center"
                gap={2}
                borderBottom="1px solid transparent"
                _hover={{ borderBottom: "2px solid yellow", textDecoration: "none" }}
                _focus={{ boxShadow: "none" }}
              >
                <Icon />
                {label}
              </Link>
            ))}
          </Box>
          
        {loading ? (
          <Flex justify="center" align="center" minH="200px">
            <Spinner size="xl" color="#FFD700" />
          </Flex>
        ) : (
          <Box
            w="full"
            overflowX="auto"
            mt={1}
            borderRadius="0 0 20px 20px"
            bgGradient="linear(to-br, #0a1f3c, #112f54)"
            boxShadow="0 8px 24px rgba(0, 0, 0, 0.4)"
          >
            <Table variant="simple" minW="1000px">
              <Thead bg="#1b3a6d" borderBottom="2px solid white">
                <Tr>
                  <Th color="white">Logo</Th>
                  <Th color="white">Time</Th>
                  <Th color="white">Capitão</Th>
                  <Th color="white">Registrado em</Th>
                  <Th color="white">Status</Th>
                  <Th color="white">Grupo</Th>
                  <Th color="white">Ações</Th>
                </Tr>
              </Thead>
              <Tbody>
                {registrations.map((reg) => {
                  const team = teamsMap.get(reg.team_id);
                  return (
                    <Tr
                      key={reg.id}
                      _hover={{ bg: "rgba(255, 255, 255, 0.05)", cursor: "pointer" }}
                      transition="background-color 0.2s ease"
                    >
                      <Td>
                        {team?.logo ? (
                          <Image
                            src={team.logo}
                            alt={team.name}
                            boxSize="40px"
                            objectFit="contain"
                            borderRadius="md"
                          />
                        ) : (
                          <Box
                            boxSize="40px"
                            bg="gray.600"
                            borderRadius="md"
                            display="flex"
                            justifyContent="center"
                            alignItems="center"
                            color="whiteAlpha.800"
                            fontWeight="bold"
                            fontSize="sm"
                          >
                            No Logo
                          </Box>
                        )}
                      </Td>
                      <Td fontWeight="semibold" color="#63b3ed">
                        {team?.name ?? reg.team_id}
                      </Td>
                      <Td color="gray.200" fontWeight="semibold">
                        {nicknamesMap.get(reg.team_id) ?? "-"}
                      </Td>
                      <Td color="gray.300">{new Date(reg.registered_at).toLocaleString("pt-BR")}</Td>
                      <Td>
                        <Tag colorScheme={reg.approved ? "green" : "red"} variant="subtle">
                          {reg.approved ? "Aprovado" : "Pendente"}
                        </Tag>
                      </Td>
                      <Td color="gray.200">{reg.group_label || "-"}</Td>
                      <Td>
                        <Button
                          size="sm"
                          bg="#FFD700"
                          color="#112f54"
                          fontWeight="bold"
                          _hover={{ bg: "#e6c200" }}
                          onClick={() => handleEditClick(reg)}
                        >
                          Editar
                        </Button>
                      </Td>
                    </Tr>
                  );
                })}
              </Tbody>
            </Table>
          </Box>
        )}

        <RegisterTeamModal
          isOpen={isCreateOpen}
          onClose={onCreateClose}
          onSuccess={handleSuccess}
          tournamentId={tournamentId}
        />

        {selectedRegistration && (
          <EditRegistrationModal
            isOpen={isEditOpen}
            onClose={() => {
              setSelectedRegistration(null);
              onEditClose();
            }}
            registration={selectedRegistration}
            onSuccess={handleSuccess}
          />
        )}

        <Text mt={6} fontSize="sm" color={accent + "cc"} textAlign="center">
          &copy; 2025 Campeonato Avaí Sports. Todos os direitos reservados.
        </Text>
      </Box>
    </Sidebar>
  );
};

export default TeamRegistrationPage;
