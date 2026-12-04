import {
  Box,
  Button,
  Flex,
  FormControl,
  FormErrorMessage,
  FormLabel,
  Grid,
  Heading,
  Input,
  Link,
  SimpleGrid,
  Text,
  Textarea,
  useToast,
} from "@chakra-ui/react";
import { useState } from "react";
import { Field, Form } from "react-final-form";
import {
  FaEnvelope,
  FaGamepad,
  FaHandshake,
  FaPaperPlane,
  FaTrophy,
  FaUsers,
} from "react-icons/fa";
import SocialMedia from "../../components/SocialMedia/SocialMedia";
import { mailerApi } from "../../API";
import { validation } from "./validation";

const contactEmail = "AvaiSportClub@gmail.com.com";

const contactTopics = [
  {
    icon: FaTrophy,
    title: "Competições",
    description: "Assuntos sobre torneios e desafios.",
  },
  {
    icon: FaUsers,
    title: "Jogadores e equipes",
    description: "Dúvidas da comunidade gamer.",
  },
  {
    icon: FaHandshake,
    title: "Parcerias",
    description: "Ideias e colaborações com a Arena.",
  },
];

const fieldStyles = {
  h: "3.25rem",
  bg: "rgba(7, 17, 29, 0.74)",
  borderColor: "rgba(255, 255, 255, 0.14)",
  borderRadius: "xl",
  color: "#F4F7FA",
  fontSize: "md",
  _placeholder: { color: "#8291A1" },
  _hover: { borderColor: "rgba(234, 197, 62, 0.55)" },
  _focusVisible: {
    borderColor: "#EAC53E",
    boxShadow: "0 0 0 1px #EAC53E",
  },
};

type ContactFieldProps = {
  name: string;
  label: string;
  id: string;
  placeholder: string;
  type?: "text" | "email";
  autoComplete?: string;
  multiline?: boolean;
};

const ContactField = ({
  name,
  label,
  id,
  placeholder,
  type = "text",
  autoComplete,
  multiline = false,
}: ContactFieldProps) => (
  <Field name={name}>
    {({ input, meta }) => (
      <FormControl isInvalid={Boolean(meta.touched && meta.invalid)} minW={0}>
        <FormLabel
          htmlFor={id}
          mb={2}
          color="#DCE4EC"
          fontSize="sm"
          fontWeight="semibold"
        >
          {label}
        </FormLabel>
        {multiline ? (
          <Textarea
            {...input}
            {...fieldStyles}
            id={id}
            h="auto"
            minH="10rem"
            resize="vertical"
            errorBorderColor="#F07878"
            placeholder={placeholder}
          />
        ) : (
          <Input
            {...input}
            {...fieldStyles}
            id={id}
            type={type}
            errorBorderColor="#F07878"
            placeholder={placeholder}
            autoComplete={autoComplete}
          />
        )}
        <FormErrorMessage>{meta.touched ? meta.error : ""}</FormErrorMessage>
      </FormControl>
    )}
  </Field>
);

const ContactUs = () => {
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const handleSubmitForm = async (values: any, form: any) => {
    setLoading(true);
    try {
      await mailerApi.post("/api/send", values);
      toast({
        title: "Mensagem enviada com sucesso!",
        status: "success",
      });
      form.restart();
    } catch (error) {
      toast({
        title: "Erro ao enviar mensagem!",
        status: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      as="main"
      position="relative"
      overflow="hidden"
      w="100%"
      maxW="100%"
      minW={0}
      minH={{ base: "calc(100vh - 5.75em)", lg: "calc(100vh - 94px)" }}
      bgImage="radial-gradient(ellipse at 12% 0%, rgba(8, 120, 194, 0.17), transparent 34%), radial-gradient(ellipse at 92% 30%, rgba(234, 197, 62, 0.09), transparent 28%), linear-gradient(145deg, #07111D 0%, #08182B 55%, #060D18 100%)"
      color="#A8B4C1"
      px={{ base: 4, sm: 6, lg: 10 }}
      py={{ base: 10, md: 14, lg: 18 }}
    >
      <Box
        aria-hidden="true"
        position="absolute"
        top={{ base: "8rem", lg: "5rem" }}
        right={{ base: "-8rem", lg: "-5rem" }}
        w={{ base: "17rem", lg: "26rem" }}
        h={{ base: "17rem", lg: "26rem" }}
        border="1px solid rgba(234, 197, 62, 0.08)"
        borderRadius="full"
        boxShadow="0 0 0 2.5rem rgba(234, 197, 62, 0.018), 0 0 0 5rem rgba(234, 197, 62, 0.012)"
        pointerEvents="none"
      />

      <Flex
        direction="column"
        w="100%"
        maxW="76rem"
        minW={0}
        mx="auto"
        gap={{ base: 7, md: 9 }}
      >
        <Flex
          direction={{ base: "column", md: "row" }}
          align={{ base: "flex-start", md: "flex-end" }}
          justify="space-between"
          gap={{ base: 5, md: 8 }}
        >
          <Box minW={0}>
            <Flex
              align="center"
              gap={2}
              w="fit-content"
              px={3}
              py={1.5}
              mb={4}
              border="1px solid rgba(234, 197, 62, 0.3)"
              borderRadius="full"
              bg="rgba(234, 197, 62, 0.07)"
            >
              <Box w="1.5" h="1.5" bg="#EAC53E" borderRadius="full" />
              <Text
                color="#EAC53E"
                fontSize="xs"
                fontWeight="bold"
                letterSpacing="0.15em"
                textTransform="uppercase"
              >
                Real Deal Arena E-Sports · Contato
              </Text>
            </Flex>
            <Heading
              as="h1"
              maxW="14ch"
              fontSize={{ base: "4xl", sm: "5xl", lg: "6xl" }}
              lineHeight="0.98"
              letterSpacing="-0.045em"
              color="#F4F7FA"
            >
              Vamos conversar<span style={{ color: "#EAC53E" }}>?</span>
            </Heading>
            <Text
              mt={{ base: 4, md: 5 }}
              maxW="42rem"
              color="#A8B4C1"
              fontSize={{ base: "md", md: "lg" }}
              lineHeight="1.75"
            >
              Fale com a equipe da Arena sobre a plataforma, competições,
              comunidade ou parcerias.
            </Text>
          </Box>

          <Flex
            align="center"
            gap={3}
            minW={{ base: 0, md: "15rem" }}
            maxW={{ base: "100%", md: "17rem" }}
            px={4}
            py={3}
            borderLeft="2px solid #EAC53E"
            bg="rgba(255, 255, 255, 0.025)"
          >
            <FaGamepad color="#EAC53E" size="1.5rem" aria-hidden="true" />
            <Box minW={0}>
              <Text
                color="#F4F7FA"
                fontSize="sm"
                fontWeight="bold"
                letterSpacing="0.04em"
              >
                Uma plataforma para competir
              </Text>
              <Text mt={1} color="#8291A1" fontSize="sm">
                Jogos, times e comunidade
              </Text>
            </Box>
          </Flex>
        </Flex>

        <Grid
          templateColumns={{ base: "minmax(0, 1fr)", lg: "0.88fr 1.12fr" }}
          gap={{ base: 4, md: 6 }}
          alignItems="stretch"
          minW={0}
        >
          <Box
            position="relative"
            overflow="hidden"
            minW={0}
            p={{ base: 5, sm: 7, lg: 8 }}
            border="1px solid rgba(234, 197, 62, 0.28)"
            borderRadius="2xl"
            bg="linear-gradient(145deg, rgba(14, 35, 55, 0.98), rgba(7, 17, 29, 0.97) 72%)"
            boxShadow="0 24px 64px rgba(0, 0, 0, 0.26)"
          >
            <FaGamepad
              aria-hidden="true"
              style={{
                position: "absolute",
                top: "1.5rem",
                right: "-1.5rem",
                color: "#EAC53E",
                opacity: 0.055,
                transform: "rotate(-12deg)",
                pointerEvents: "none",
              }}
              size="13rem"
            />
            <Flex
              position="relative"
              direction="column"
              h="100%"
              minW={0}
              gap={{ base: 6, md: 7 }}
            >
              <Box>
                <Flex align="center" gap={3}>
                  <Flex
                    align="center"
                    justify="center"
                    w="3rem"
                    h="3rem"
                    flexShrink={0}
                    border="1px solid rgba(234, 197, 62, 0.36)"
                    borderRadius="xl"
                    bg="rgba(234, 197, 62, 0.1)"
                    color="#EAC53E"
                  >
                    <FaGamepad size="1.4rem" aria-hidden="true" />
                  </Flex>
                  <Text
                    color="#EAC53E"
                    fontSize="xs"
                    fontWeight="bold"
                    letterSpacing="0.16em"
                    textTransform="uppercase"
                  >
                    Conecte-se com a Arena
                  </Text>
                </Flex>
                <Heading
                  as="h2"
                  mt={5}
                  maxW="15ch"
                  color="#F4F7FA"
                  fontSize={{ base: "2xl", sm: "3xl" }}
                  lineHeight="1.15"
                  letterSpacing="-0.025em"
                >
                  Toda grande partida começa com uma conversa.
                </Heading>
                <Text mt={3} color="#A8B4C1" fontSize="md" lineHeight="1.75">
                  Escolha o assunto que melhor representa sua mensagem. A equipe
                  da Arena está por aqui para receber sua ideia.
                </Text>
              </Box>

              <SimpleGrid columns={1} spacing={3}>
                {contactTopics.map((topic) => {
                  const TopicIcon = topic.icon;

                  return (
                    <Flex key={topic.title} align="center" gap={3} minW={0}>
                      <Flex
                        align="center"
                        justify="center"
                        w="2.5rem"
                        h="2.5rem"
                        flexShrink={0}
                        border="1px solid rgba(255, 255, 255, 0.1)"
                        borderRadius="lg"
                        bg="rgba(255, 255, 255, 0.035)"
                        color="#EAC53E"
                      >
                        <TopicIcon aria-hidden="true" />
                      </Flex>
                      <Box minW={0}>
                        <Text color="#F4F7FA" fontSize="sm" fontWeight="bold">
                          {topic.title}
                        </Text>
                        <Text color="#8291A1" fontSize="sm" lineHeight="1.5">
                          {topic.description}
                        </Text>
                      </Box>
                    </Flex>
                  );
                })}
              </SimpleGrid>

              <Box
                mt="auto"
                pt={{ base: 5, md: 6 }}
                borderTop="1px solid rgba(255, 255, 255, 0.1)"
              >
                <Text
                  mb={2}
                  color="#8291A1"
                  fontSize="xs"
                  fontWeight="bold"
                  letterSpacing="0.14em"
                  textTransform="uppercase"
                >
                  Se preferir, escreva para nós
                </Text>
                <Link
                  href={`mailto:${contactEmail}`}
                  display="flex"
                  alignItems="center"
                  gap={3}
                  minW={0}
                  px={4}
                  py={3.5}
                  border="1px solid rgba(255, 255, 255, 0.12)"
                  borderRadius="xl"
                  bg="rgba(255, 255, 255, 0.035)"
                  color="#F4F7FA"
                  fontWeight="semibold"
                  textDecoration="none"
                  transition="border-color 180ms ease, background-color 180ms ease"
                  _hover={{
                    borderColor: "rgba(234, 197, 62, 0.55)",
                    bg: "rgba(234, 197, 62, 0.06)",
                    textDecoration: "none",
                  }}
                  _focusVisible={{
                    outline: "2px solid #FEE460",
                    outlineOffset: "3px",
                  }}
                >
                  <Flex
                    align="center"
                    justify="center"
                    w="2.5rem"
                    h="2.5rem"
                    flexShrink={0}
                    borderRadius="lg"
                    bg="rgba(234, 197, 62, 0.13)"
                    color="#EAC53E"
                  >
                    <FaEnvelope aria-hidden="true" />
                  </Flex>
                  <Text minW={0} fontSize={{ base: "sm", sm: "md" }} wordBreak="break-word">
                    {contactEmail}
                  </Text>
                </Link>

                <Flex
                  align={{ base: "flex-start", sm: "center" }}
                  justify="space-between"
                  direction={{ base: "column", sm: "row" }}
                  gap={2}
                  mt={5}
                >
                  <Text color="#A8B4C1" fontSize="sm">
                    Acompanhe a Arena
                  </Text>
                  <Box
                    sx={{
                      a: {
                        color: "#F4F7FA",
                        borderRadius: "0.5rem",
                        transition: "color 160ms ease, background-color 160ms ease",
                        _hover: {
                          color: "#EAC53E",
                          bg: "rgba(255, 255, 255, 0.07)",
                        },
                      },
                    }}
                  >
                    <SocialMedia isFooter iconColor="white" />
                  </Box>
                </Flex>
              </Box>
            </Flex>
          </Box>

          <Box
            minW={0}
            p={{ base: 5, sm: 7, lg: 8 }}
            border="1px solid rgba(255, 255, 255, 0.12)"
            borderRadius="2xl"
            bg="linear-gradient(155deg, rgba(14, 29, 45, 0.96), rgba(8, 20, 34, 0.98))"
            boxShadow="0 24px 64px rgba(0, 0, 0, 0.22)"
          >
            <Flex direction="column" h="100%" minW={0}>
              <Box mb={{ base: 6, md: 7 }}>
                <Text
                  color="#EAC53E"
                  fontSize="xs"
                  fontWeight="bold"
                  letterSpacing="0.16em"
                  textTransform="uppercase"
                >
                  Envie uma mensagem
                </Text>
                <Heading
                  as="h2"
                  mt={2}
                  color="#F4F7FA"
                  fontSize={{ base: "2xl", sm: "3xl" }}
                  lineHeight="1.15"
                >
                  Conte para nós
                </Heading>
                <Text mt={2} color="#A8B4C1" fontSize="md" lineHeight="1.7">
                  Preencha os campos e entre em contato com a equipe da Arena.
                </Text>
              </Box>

              <Form
                onSubmit={handleSubmitForm}
                validate={validation}
                render={({ handleSubmit, invalid }) => (
                  <form onSubmit={handleSubmit} style={{ width: "100%" }}>
                    <Flex
                      direction={{ base: "column", sm: "row" }}
                      gap={4}
                      mb={4}
                    >
                      <Box flex="1" minW={0}>
                        <ContactField
                          name="firstName"
                          label="Nome"
                          id="contact-first-name"
                          placeholder="Seu nome"
                          autoComplete="given-name"
                        />
                      </Box>
                      <Box flex="1" minW={0}>
                        <ContactField
                          name="lastName"
                          label="Sobrenome"
                          id="contact-last-name"
                          placeholder="Seu sobrenome"
                          autoComplete="family-name"
                        />
                      </Box>
                    </Flex>

                    <Flex direction="column" gap={4} mb={5}>
                      <ContactField
                        name="email"
                        label="E-mail"
                        id="contact-email"
                        type="email"
                        placeholder="voce@exemplo.com"
                        autoComplete="email"
                      />
                      <ContactField
                        name="message"
                        label="Mensagem"
                        id="contact-message"
                        placeholder="Escreva sua mensagem para a Arena..."
                        multiline
                      />
                    </Flex>

                    <Flex
                      direction={{ base: "column", sm: "row" }}
                      align={{ base: "stretch", sm: "center" }}
                      justify="space-between"
                      gap={4}
                    >
                      <Text
                        maxW="25rem"
                        color="#8291A1"
                        fontSize="sm"
                        lineHeight="1.55"
                      >
                        Sua mensagem será encaminhada à equipe da Real Deal Arena E-Sports.
                      </Text>
                      <Button
                        type="submit"
                        isDisabled={invalid || loading}
                        isLoading={loading}
                        loadingText="Enviando..."
                        leftIcon={<FaPaperPlane aria-hidden="true" />}
                        w={{ base: "100%", sm: "auto" }}
                        minW={{ sm: "12.5rem" }}
                        h="3.25rem"
                        px={6}
                        flexShrink={0}
                        bg="#EAC53E"
                        color="#07111D"
                        borderRadius="xl"
                        fontWeight="bold"
                        boxShadow="0 10px 26px rgba(234, 197, 62, 0.13)"
                        transition="background-color 180ms ease, transform 180ms ease, box-shadow 180ms ease"
                        _hover={{
                          bg: "#FEE460",
                          transform: "translateY(-2px)",
                          boxShadow: "0 14px 30px rgba(234, 197, 62, 0.2)",
                          _disabled: {
                            bg: "#EAC53E",
                            transform: "none",
                            boxShadow: "0 10px 26px rgba(234, 197, 62, 0.13)",
                          },
                        }}
                        _disabled={{ opacity: 0.55, cursor: "not-allowed" }}
                        _focusVisible={{
                          outline: "2px solid #FEE460",
                          outlineOffset: "3px",
                        }}
                      >
                        Enviar mensagem
                      </Button>
                    </Flex>
                  </form>
                )}
              />
            </Flex>
          </Box>
        </Grid>
      </Flex>
    </Box>
  );
};

export default ContactUs;
