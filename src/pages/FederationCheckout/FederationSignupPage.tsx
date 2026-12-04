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
import { apiFetch } from "../../API";
import {
  BillingPeriod,
  FederationDemoOrder,
  federationDemoService,
} from "../../services/federationDemoService";
import { FederationCheckoutLayout } from "./FederationCheckoutLayout";

interface SignupForm {
  administratorName: string;
  email: string;
  administratorPhone: string;
  password: string;
  confirmPassword: string;
  federationName: string;
  acronym: string;
  cnpj: string;
  federationPhone: string;
  state: string;
  city: string;
}

interface FederationRegistrationRequest {
  user: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: "admin";
  };
  federation: {
    name: string;
    acronym: string;
    cnpj: string | null;
    phone: string;
    state: string;
    city: string;
  };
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
  cnpj: "",
  federationPhone: "",
  state: "",
  city: "",
};

const inputStyles = {
  h: "3rem",
  w: "100%",
  mb: 0,
  px: 4,
  bg: "rgba(255,255,255,0.045)",
  color: "white",
  border: "1px solid rgba(180,197,213,0.22)",
  borderRadius: "xl",
  _placeholder: { color: "rgba(184,197,209,0.52)" },
  _hover: { borderColor: "rgba(234,197,62,0.48)" },
  _focus: { borderColor: "#EAC53E", boxShadow: "0 0 0 1px #EAC53E" },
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

const getResumePath = (order: FederationDemoOrder) =>
  order.status === "pagamento_confirmado" || order.status === "federacao_ativa"
    ? "/cadastro-federacao/confirmacao"
    : "/cadastro-federacao/pagamento";

const FederationSignupPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const queryPeriod = new URLSearchParams(location.search).get("period");
  const billingPeriod: BillingPeriod = queryPeriod === "quarterly" ? "quarterly" : "monthly";
  const [form, setForm] = useState<SignupForm>(initialForm);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [submissionError, setSubmissionError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [logoPreview, setLogoPreview] = useState("");
  const [logoError, setLogoError] = useState("");
  const [resumeOrder, setResumeOrder] = useState<FederationDemoOrder | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const current = federationDemoService.getCurrentOrder();
    setResumeOrder(current?.status === "federacao_ativa" ? null : current);
  }, []);

  useEffect(() => {
    if (logoPreview.startsWith("blob:")) {
      return () => URL.revokeObjectURL(logoPreview);
    }
    return undefined;
  }, [logoPreview]);

  const handleFieldChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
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
    setIsSubmitting(true);
    try {
      const payload: FederationRegistrationRequest = {
        user: {
          name: form.administratorName.trim(),
          email: form.email.trim(),
          phone: form.administratorPhone.trim(),
          password: form.password,
          role: "admin",
        },
        federation: {
          name: form.federationName.trim(),
          acronym: form.acronym.trim().toUpperCase(),
          cnpj: form.cnpj.trim() || null,
          phone: form.federationPhone.trim(),
          state: form.state,
          city: form.city.trim(),
        },
      };

      const response = await apiFetch("/api/federations/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const responseBody = await response.json().catch(() => null) as { message?: unknown } | null;
      if (!response.ok) {
        throw new Error(
          typeof responseBody?.message === "string"
            ? responseBody.message
            : "Não foi possível cadastrar a federação. Tente novamente."
        );
      }

      const order = await federationDemoService.submitRegistration({
        federationName: form.federationName.trim(),
        acronym: form.acronym.trim().toUpperCase(),
        administratorName: form.administratorName.trim(),
        billingPeriod,
        paymentMethod: "pix",
      });
      navigate(`/cadastro-federacao/pagamento?order=${encodeURIComponent(order.id)}`);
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
    if (resumeOrder) navigate(getResumePath(resumeOrder));
  };

  return (
    <FederationCheckoutLayout
      step={1}
      billingPeriod={billingPeriod}
      paymentMethod="pix"
      onContinue={() => formRef.current?.requestSubmit()}
      isContinuing={isSubmitting}
      continueDisabled={isSubmitting}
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

        {resumeOrder && (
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
              <Text fontWeight="bold">Você tem uma contratação demonstrativa em andamento.</Text>
              <Text mt={1} color="#B9C8D6" fontSize="sm">
                {resumeOrder.federationName} · pedido {resumeOrder.id}
              </Text>
              <Button mt={3} size="sm" color="#07111D" bg="#EAC53E" onClick={resumeContract}>
                Retomar pagamento simulado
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
                O e-mail será usado como identificador de acesso quando o cadastro real estiver disponível.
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
                Esta demonstração não cria uma conta nem salva sua senha.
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
                <FormControl>
                  <FormLabel sx={labelStyles}>CNPJ <Text as="span" color="#8291A1" fontWeight="normal">(opcional)</Text></FormLabel>
                  <Input name="cnpj" value={form.cnpj} onChange={handleFieldChange} inputMode="numeric" placeholder="00.000.000/0000-00" {...inputStyles} />
                </FormControl>
                <FormControl isRequired>
                  <FormLabel sx={labelStyles}>Telefone da federação</FormLabel>
                  <Input required name="federationPhone" type="tel" value={form.federationPhone} onChange={handleFieldChange} placeholder="(00) 0000-0000" {...inputStyles} />
                </FormControl>
                <FormControl isRequired>
                  <FormLabel sx={labelStyles}>Estado</FormLabel>
                  <Select required name="state" value={form.state} onChange={handleFieldChange} placeholder="Selecione" bg="rgba(255,255,255,0.045)" color="white" borderColor="rgba(180,197,213,0.22)" borderRadius="xl" h="3rem" _focus={{ borderColor: "#EAC53E", boxShadow: "0 0 0 1px #EAC53E" }} sx={{ "option": { color: "#07111D" } }}>
                    {states.map(([uf, name]) => <option key={uf} value={uf}>{name}</option>)}
                  </Select>
                </FormControl>
                <FormControl isRequired>
                  <FormLabel sx={labelStyles}>Cidade</FormLabel>
                  <Input required name="city" value={form.city} onChange={handleFieldChange} placeholder="Nome da cidade" {...inputStyles} />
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
              Os dados deste formulário são usados somente nesta demonstração. Senha, e-mail, telefones, CNPJ, endereço, logo e forma de pagamento não são gravados no armazenamento local.
            </Text>
          </VStack>
        </form>
      </VStack>
    </FederationCheckoutLayout>
  );
};

export default FederationSignupPage;
