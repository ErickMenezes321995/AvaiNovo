import {
  Alert,
  AlertIcon,
  Avatar,
  Box,
  Button,
  Flex,
  FormControl,
  FormErrorMessage,
  FormLabel,
  Grid,
  Heading,
  Input,
  InputGroup,
  InputRightElement,
  Select,
  Text,
  VStack,
} from "@chakra-ui/react";
import { ViewIcon, ViewOffIcon } from "@chakra-ui/icons";
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FederationRegistrationPayload,
  HOMOLOGATION_PACKAGE,
  SavedFederationRegistration,
  federationPaymentService,
} from "../../services/federationPaymentService";
import { FederationCheckoutLayout } from "./FederationCheckoutLayout";

interface SignupForm {
  administratorName: string;
  email: string;
  administratorPhone: string;
  password: string;
  confirmPassword: string;
  federationName: string;
  acronym: string;
  federationPhone: string;
  state: string;
  city: string;
}

const states = [
  ["AC", "Acre"], ["AL", "Alagoas"], ["AP", "Amapá"], ["AM", "Amazonas"],
  ["BA", "Bahia"], ["CE", "Ceará"], ["DF", "Distrito Federal"], ["ES", "Espírito Santo"],
  ["GO", "Goiás"], ["MA", "Maranhão"], ["MT", "Mato Grosso"], ["MS", "Mato Grosso do Sul"],
  ["MG", "Minas Gerais"], ["PA", "Pará"], ["PB", "Paraíba"], ["PR", "Paraná"],
  ["PE", "Pernambuco"], ["PI", "Piauí"], ["RJ", "Rio de Janeiro"], ["RN", "Rio Grande do Norte"],
  ["RS", "Rio Grande do Sul"], ["RO", "Rondônia"], ["RR", "Roraima"], ["SC", "Santa Catarina"],
  ["SP", "São Paulo"], ["SE", "Sergipe"], ["TO", "Tocantins"],
];

const initialForm: SignupForm = {
  administratorName: "",
  email: "",
  administratorPhone: "",
  password: "",
  confirmPassword: "",
  federationName: "",
  acronym: "",
  federationPhone: "",
  state: "",
  city: "",
};

const inputStyles = {
  h: "3rem",
  w: "100%",
  mb: 0,
  px: 4,
  bg: "#0B1927",
  color: "#E2E8F0",
  caretColor: "#FEE460",
  border: "1px solid rgba(180,197,213,0.22)",
  borderRadius: "xl",
  _placeholder: { color: "#8291A1" },
  _hover: { borderColor: "rgba(234,197,62,0.48)" },
  _focus: { bg: "#0B1927", borderColor: "#EAC53E", boxShadow: "0 0 0 1px #EAC53E" },
  _autofill: {
    boxShadow: "0 0 0 1000px #0B1927 inset",
    WebkitTextFillColor: "#E2E8F0",
    caretColor: "#FEE460",
  },
};

const labelStyles = {
  mb: 1.5,
  color: "#C5D0DA",
  fontSize: "sm",
  fontWeight: "600",
};

const sectionTitleStyles = {
  as: "h2" as const,
  fontSize: "lg",
  color: "white",
};

const formatPhone = (value: string) => {
  const rawDigits = value.replace(/\D/g, "");
  if (!rawDigits) return "";
  if (rawDigits.length <= 2) return `(${rawDigits}`;

  const isMobile = rawDigits[2] === "9";
  const digits = rawDigits.slice(0, isMobile ? 11 : 10);
  const areaCode = digits.slice(0, 2);
  const phoneNumber = digits.slice(2);
  const splitAt = isMobile ? 5 : 4;
  const formattedNumber = phoneNumber.length > splitAt
    ? `${phoneNumber.slice(0, splitAt)}-${phoneNumber.slice(splitAt)}`
    : phoneNumber;

  return `(${areaCode}) ${formattedNumber}`;
};

const FederationSignupPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const requestedPackageId = new URLSearchParams(location.search).get("packageId");
  const packageIsEnabled = !requestedPackageId || requestedPackageId === HOMOLOGATION_PACKAGE.id;
  const [form, setForm] = useState<SignupForm>(initialForm);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [submissionError, setSubmissionError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [logoPreview, setLogoPreview] = useState("");
  const [logoError, setLogoError] = useState("");
  const [resumeRegistration, setResumeRegistration] = useState<SavedFederationRegistration | null>(null);
  const [cities, setCities] = useState<string[]>([]);
  const [citiesLoading, setCitiesLoading] = useState(false);
  const [citiesError, setCitiesError] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    setResumeRegistration(federationPaymentService.getSavedRegistration());
  }, []);

  useEffect(() => {
    if (logoPreview.startsWith("blob:")) {
      return () => URL.revokeObjectURL(logoPreview);
    }
    return undefined;
  }, [logoPreview]);

  useEffect(() => {
    if (!form.state) {
      setCities([]);
      setCitiesLoading(false);
      setCitiesError(false);
      return undefined;
    }

    let cancelled = false;
    setCities([]);
    setCitiesLoading(true);
    setCitiesError(false);

    const loadCities = async () => {
      try {
        const response = await fetch(
          `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${form.state}/municipios?orderBy=nome`
        );
        if (!response.ok) throw new Error("Falha ao carregar municípios");
        const municipalities = await response.json() as Array<{ nome: string }>;
        if (!cancelled) setCities(municipalities.map(({ nome }) => nome));
      } catch {
        if (!cancelled) setCitiesError(true);
      } finally {
        if (!cancelled) setCitiesLoading(false);
      }
    };

    void loadCities();
    return () => { cancelled = true; };
  }, [form.state]);

  const handleFieldChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    const formattedValue = name === "administratorPhone" || name === "federationPhone"
      ? formatPhone(value)
      : value;
    setForm((current) => ({
      ...current,
      [name]: formattedValue,
      ...(name === "state" ? { city: "" } : {}),
    }));
  };

  const handleLogo = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setLogoError("Escolha um arquivo de imagem válido.");
      event.target.value = "";
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setLogoError("A imagem deve ter no máximo 2 MB.");
      event.target.value = "";
      return;
    }
    setLogoError("");
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (form.password.length < 8) {
      setPasswordError("A senha deve conter pelo menos 8 caracteres.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setPasswordError("As senhas não coincidem.");
      return;
    }

    setPasswordError("");
    setSubmissionError("");
    if (!packageIsEnabled) {
      setSubmissionError("Este pacote não está habilitado durante a homologação.");
      return;
    }
    if (resumeRegistration) {
      navigate("/federation-registration/payment");
      return;
    }
    setIsSubmitting(true);
    try {
      const payload: FederationRegistrationPayload = {
        user: {
          name: form.administratorName.trim(),
          email: form.email.trim(),
          phone: form.administratorPhone.replace(/\D/g, ""),
          password: form.password,
        },
        federation: {
          name: form.federationName.trim(),
          acronym: form.acronym.trim().toUpperCase(),
          phone: form.federationPhone.replace(/\D/g, ""),
          state: form.state,
          city: form.city.trim(),
        },
        packageId: HOMOLOGATION_PACKAGE.id,
      };

      const registration = await federationPaymentService.createRegistration(payload);
      window.location.assign(registration.checkoutUrl);
    } catch (error) {
      setSubmissionError(
        error instanceof Error
          ? error.message
          : "Não foi possível cadastrar a federação. Tente novamente."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const resumeContract = () => {
    if (resumeRegistration) navigate("/federation-registration/payment");
  };

  return (
    <FederationCheckoutLayout
      step={1}
      packageId={HOMOLOGATION_PACKAGE.id}
      onContinue={() => formRef.current?.requestSubmit()}
      isContinuing={isSubmitting}
      continueDisabled={isSubmitting || !packageIsEnabled || Boolean(resumeRegistration)}
    >
      <VStack align="stretch" spacing={6}>
        <Box>
          <Text color="#EAC53E" fontSize="xs" fontWeight="800" letterSpacing="0.14em" textTransform="uppercase">
            Etapa 1 de 3
          </Text>
          <Heading as="h1" mt={2} fontSize={{ base: "2xl", md: "3xl" }} letterSpacing="-0.025em">
            Cadastre sua federação
          </Heading>
          <Text mt={2} color="#A8B4C1" fontSize="sm" lineHeight="1.65">
            Informe os dados do administrador e da federação para continuar.
          </Text>
        </Box>

        {!packageIsEnabled && (
          <Alert status="warning" borderRadius="xl">
            <AlertIcon />
            <Text fontSize="sm">Este pacote está desabilitado durante a homologação. Selecione o pacote disponível na página de contratação.</Text>
          </Alert>
        )}

        {resumeRegistration && (
          <Alert
            status="info"
            alignItems="flex-start"
            bg="rgba(8,120,194,0.12)"
            border="1px solid rgba(8,120,194,0.35)"
            borderRadius="xl"
            color="white"
          >
            <AlertIcon color="#72C5F4" mt={1} />
            <Box flex="1">
              <Text fontWeight="bold">Você tem um cadastro federativo em andamento.</Text>
              <Text mt={1} color="#B9C8D6" fontSize="sm">
                Cadastro {resumeRegistration.registrationId}
              </Text>
              <Button mt={3} size="sm" color="#07111D" bg="#EAC53E" onClick={resumeContract}>
                Acompanhar cadastro
              </Button>
            </Box>
          </Alert>
        )}

        <form ref={formRef} onSubmit={handleSubmit}>
          <VStack align="stretch" spacing={7}>
            {submissionError && (
              <Alert status="error" borderRadius="xl">
                <AlertIcon />
                <Text fontSize="sm">{submissionError}</Text>
              </Alert>
            )}
            <Box>
              <Heading {...sectionTitleStyles}>Administrador da federação</Heading>
              <Text mt={1} color="#8291A1" fontSize="sm">
                Use este e-mail para entrar na plataforma após a ativação da federação.
              </Text>
              <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={4} mt={4}>
                <FormControl isRequired gridColumn={{ base: "auto", md: "span 2" }}>
                  <FormLabel sx={labelStyles}>Nome completo</FormLabel>
                  <Input required name="administratorName" value={form.administratorName} onChange={handleFieldChange} autoComplete="name" placeholder="Nome e sobrenome" {...inputStyles} />
                </FormControl>
                <FormControl isRequired>
                  <FormLabel sx={labelStyles}>E-mail</FormLabel>
                  <Input required name="email" type="email" value={form.email} onChange={handleFieldChange} autoComplete="email" placeholder="voce@exemplo.com" {...inputStyles} />
                </FormControl>
                <FormControl isRequired>
                  <FormLabel sx={labelStyles}>Telefone</FormLabel>
                  <Input required name="administratorPhone" type="tel" value={form.administratorPhone} onChange={handleFieldChange} autoComplete="tel" placeholder="(00) 00000-0000" {...inputStyles} />
                </FormControl>
                <FormControl isRequired isInvalid={Boolean(passwordError)}>
                  <FormLabel sx={labelStyles}>Senha</FormLabel>
                  <InputGroup>
                    <Input required name="password" type={passwordVisible ? "text" : "password"} value={form.password} onChange={handleFieldChange} autoComplete="new-password" minLength={8} placeholder="Mínimo de 8 caracteres" pr="3.5rem" {...inputStyles} />
                    <InputRightElement h="3rem" w="3rem">
                      <Button type="button" aria-label={passwordVisible ? "Ocultar senha" : "Mostrar senha"} variant="ghost" color="#EAC53E" onClick={() => setPasswordVisible((visible) => !visible)}>
                        {passwordVisible ? <ViewOffIcon /> : <ViewIcon />}
                      </Button>
                    </InputRightElement>
                  </InputGroup>
                  <FormErrorMessage>{passwordError}</FormErrorMessage>
                </FormControl>
                <FormControl isRequired isInvalid={Boolean(passwordError)}>
                  <FormLabel sx={labelStyles}>Confirmação de senha</FormLabel>
                  <Input required name="confirmPassword" type={passwordVisible ? "text" : "password"} value={form.confirmPassword} onChange={handleFieldChange} autoComplete="new-password" placeholder="Digite a senha novamente" {...inputStyles} />
                  <FormErrorMessage>{passwordError}</FormErrorMessage>
                </FormControl>
              </Grid>
              <Text mt={3} color="#8291A1" fontSize="sm">
                A senha é enviada ao backend no cadastro e não fica armazenada no navegador.
              </Text>
            </Box>

            <Box pt={6} borderTop="1px solid rgba(255,255,255,0.1)">
              <Heading {...sectionTitleStyles}>Dados da federação</Heading>
              <Text mt={1} color="#8291A1" fontSize="sm">
                Você pode adicionar a logo agora ou deixar para depois.
              </Text>
              <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={4} mt={4}>
                <FormControl isRequired gridColumn={{ base: "auto", md: "span 2" }}>
                  <FormLabel sx={labelStyles}>Nome da federação</FormLabel>
                  <Input required name="federationName" value={form.federationName} onChange={handleFieldChange} placeholder="Ex.: Federação Estadual de E-Sports" {...inputStyles} />
                </FormControl>
                <FormControl isRequired>
                  <FormLabel sx={labelStyles}>Sigla</FormLabel>
                  <Input required name="acronym" value={form.acronym} onChange={handleFieldChange} maxLength={10} placeholder="Ex.: FEE" {...inputStyles} />
                </FormControl>
                <FormControl isRequired>
                  <FormLabel sx={labelStyles}>Telefone da federação</FormLabel>
                  <Input required name="federationPhone" type="tel" value={form.federationPhone} onChange={handleFieldChange} placeholder="(00) 00000-0000" {...inputStyles} />
                </FormControl>
                <FormControl isRequired>
                  <FormLabel sx={labelStyles}>Estado</FormLabel>
                  <Select required name="state" value={form.state} onChange={handleFieldChange} placeholder="Selecione" bg="#0B1927" color={form.state ? "#E2E8F0" : "#8291A1"} borderColor="rgba(180,197,213,0.22)" borderRadius="xl" h="3rem" _focus={{ bg: "#0B1927", borderColor: "#EAC53E", boxShadow: "0 0 0 1px #EAC53E" }} sx={{ "option": { color: "#07111D" } }}>
                    {states.map(([uf, name]) => <option key={uf} value={uf}>{name}</option>)}
                  </Select>
                </FormControl>
                <FormControl isRequired>
                  <FormLabel sx={labelStyles}>Cidade</FormLabel>
                  <Select required name="city" value={form.city} onChange={handleFieldChange} placeholder={!form.state ? "Selecione o estado primeiro" : citiesLoading ? "Carregando cidades..." : citiesError ? "Não foi possível carregar cidades" : "Selecione a cidade"} isDisabled={!form.state || citiesLoading || citiesError} bg="#0B1927" color={form.city ? "#E2E8F0" : "#8291A1"} borderColor="rgba(180,197,213,0.22)" borderRadius="xl" h="3rem" _focus={{ bg: "#0B1927", borderColor: "#EAC53E", boxShadow: "0 0 0 1px #EAC53E" }} sx={{ "option": { color: "#07111D" } }}>
                    {cities.map((city) => <option key={city} value={city}>{city}</option>)}
                  </Select>
                </FormControl>
                <FormControl gridColumn={{ base: "auto", md: "span 2" }}>
                  <FormLabel sx={labelStyles}>Logo da federação <Text as="span" color="#8291A1" fontWeight="normal">(opcional)</Text></FormLabel>
                  <Flex align="center" gap={4} p={4} border="1px dashed rgba(180,197,213,0.3)" borderRadius="xl">
                    <Avatar src={logoPreview || undefined} name={form.federationName} bg="rgba(234,197,62,0.12)" color="#EAC53E" borderRadius="lg" />
                    <Box flex="1">
                      <Button type="button" size="sm" variant="outline" borderColor="rgba(234,197,62,0.5)" color="#FEE460" onClick={() => fileInputRef.current?.click()}>
                        Escolher imagem
                      </Button>
                      <Text mt={1.5} color="#8291A1" fontSize="xs">PNG, JPG ou WEBP · até 2 MB. A prévia não é salva.</Text>
                      {logoError && <Text mt={1} color="#FCA5A5" fontSize="xs">{logoError}</Text>}
                    </Box>
                    <Input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp" display="none" onChange={handleLogo} aria-label="Enviar logo da federação" />
                  </Flex>
                </FormControl>
              </Grid>
            </Box>

            <Text color="#718096" fontSize="xs" lineHeight="1.6">
              O navegador guarda somente os identificadores necessários para retomar o cadastro. A senha e os demais dados pessoais não são gravados no armazenamento local.
            </Text>
          </VStack>
        </form>
      </VStack>
    </FederationCheckoutLayout>
  );
};

export default FederationSignupPage;
