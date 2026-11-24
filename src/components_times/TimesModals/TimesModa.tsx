import React, { useEffect, useState } from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  Button,
  FormControl,
  FormLabel,
  Input,
  Flex,
  Checkbox,
  AlertDialog,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
  Image,
  IconButton,
  Text,
  Icon,
} from "@chakra-ui/react";
import { DeleteIcon } from "@chakra-ui/icons";
import { FiUpload } from "react-icons/fi";

export function EditTimerModal({
  isOpen,
  onClose,
  selectedPlayer,
  setSelectedPlayer,
  handleSave,
  onDeleteAlertOpen,
}: {
  isOpen: boolean;
  onClose: () => void;
  selectedPlayer: any;
  setSelectedPlayer: React.Dispatch<React.SetStateAction<any>>;
  handleSave: (logoFile: File | null, removeLogo: boolean) => Promise<void>;
  onDeleteAlertOpen: () => void;
}) {
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);

  useEffect(() => {
    setLogoFile(null);
    setPreviewUrl(null);
    setRemoveLogo(false);
  }, [selectedPlayer?.id, isOpen]);

  useEffect(() => {
    if (!logoFile) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(logoFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [logoFile]);

  if (!selectedPlayer) return null;

  const handleLogoSelection = (file: File | null) => {
    if (!file) return;
    setLogoFile(file);
    setRemoveLogo(false);
  };

  const handleLogoRemoval = () => {
    setLogoFile(null);
    setRemoveLogo(true);
  };

  const displayedLogo = previewUrl || (!removeLogo ? selectedPlayer.logo : "");

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent borderRadius="lg" p={4}>
        <ModalHeader bg="rgba(7, 111, 214, 0.7)" color="white" borderTopRadius="lg">
          Editar Time
        </ModalHeader>
        <ModalCloseButton color="white" />
        <ModalBody mt={4}>
          <FormControl mb={4}>
            <FormLabel>NOME</FormLabel>
            <Input
              type="text"
              value={selectedPlayer.name || ""}
              onChange={(e) =>
                setSelectedPlayer((prev: any) => ({ ...prev, name: e.target.value }))
              }
            />
          </FormControl>
          <FormControl mb={4}>
            <FormLabel>LOGO DO TIME</FormLabel>
            <Input
              type="file"
              accept="image/*"
              id="editar-logo-time"
              display="none"
              onChange={(e) => {
                handleLogoSelection(e.target.files?.[0] || null);
                e.currentTarget.value = "";
              }}
            />
            <Button
              as="label"
              htmlFor="editar-logo-time"
              leftIcon={<Icon as={FiUpload} />}
              variant="outline"
              cursor="pointer"
            >
              Escolher imagem
            </Button>
            {logoFile && (
              <Text mt={2} fontSize="sm" noOfLines={1}>
                Arquivo: {logoFile.name}
              </Text>
            )}
            {displayedLogo && (
              <Flex mt={3} align="center" gap={3}>
                <Image
                  src={displayedLogo}
                  alt="Pré-visualização da logo do time"
                  boxSize="72px"
                  borderRadius="md"
                  objectFit="cover"
                />
                {/* <IconButton
                  aria-label="Remover logo do time"
                  icon={<DeleteIcon />}
                  size="sm"
                  variant="ghost"
                  colorScheme="red"
                  onClick={handleLogoRemoval}
                /> */}
              </Flex>
            )}
          </FormControl>
          <FormControl mb={4}>
            <FormLabel>CAPITÃO ID</FormLabel>
            <Input
              type="number"
              value={selectedPlayer.captain_id || ""}
              onChange={(e) =>
                setSelectedPlayer((prev: any) => ({
                  ...prev,
                  captain_id: e.target.value ? Number(e.target.value) : null,
                }))
              }
            />
          </FormControl>
          <FormControl mb={4}>
            <Checkbox
              isChecked={selectedPlayer.active || false}
              onChange={(e) =>
                setSelectedPlayer((prev: any) => ({ ...prev, active: e.target.checked }))
              }
            >
              Ativo
            </Checkbox>
          </FormControl>
        </ModalBody>
        <ModalFooter gap={3}>
          <Button colorScheme="yellow" onClick={() => handleSave(logoFile, removeLogo)}>
            Salvar
          </Button>
          <Button colorScheme="red" onClick={onDeleteAlertOpen}>
            Deletar Time
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export function AddTimerModal({
  isOpen,
  onClose,
  newPlayer,
  setNewPlayer,
  handleAddSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  newPlayer: any;
  setNewPlayer: React.Dispatch<React.SetStateAction<any>>;
  handleAddSave: (logoFile: File | null) => Promise<void>;
}) {
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    setLogoFile(null);
  }, [isOpen]);

  useEffect(() => {
    if (!logoFile) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(logoFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [logoFile]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent borderRadius="lg" p={4}>
        <ModalHeader bg="rgba(7, 111, 214, 0.7)" color="white" borderTopRadius="lg">
          Adicionar Time
        </ModalHeader>
        <ModalCloseButton color="white" />
        <ModalBody mt={4}>
          <FormControl mb={4}>
            <FormLabel>NOME</FormLabel>
            <Input
              type="text"
              value={newPlayer.name || ""}
              onChange={(e) =>
                setNewPlayer((prev: any) => ({ ...prev, name: e.target.value }))
              }
            />
          </FormControl>
          <FormControl mb={4}>
            <FormLabel>LOGO DO TIME</FormLabel>
            <Input
              type="file"
              accept="image/*"
              id="adicionar-logo-time"
              display="none"
              onChange={(e) => {
                setLogoFile(e.target.files?.[0] || null);
                e.currentTarget.value = "";
              }}
            />
            <Button
              as="label"
              htmlFor="adicionar-logo-time"
              leftIcon={<Icon as={FiUpload} />}
              variant="outline"
              cursor="pointer"
            >
              Escolher imagem
            </Button>
            {logoFile && (
              <Text mt={2} fontSize="sm" noOfLines={1}>
                Arquivo: {logoFile.name}
              </Text>
            )}
            {previewUrl && (
              <Flex mt={3} align="center" gap={3}>
                <Image
                  src={previewUrl}
                  alt="Pré-visualização da logo do time"
                  boxSize="72px"
                  borderRadius="md"
                  objectFit="cover"
                />
                <IconButton
                  aria-label="Remover logo do time"
                  icon={<DeleteIcon />}
                  size="sm"
                  variant="ghost"
                  colorScheme="red"
                  onClick={() => setLogoFile(null)}
                />
              </Flex>
            )}
          </FormControl>
          <FormControl mb={4}>
            <FormLabel>CAPITÃO ID</FormLabel>
            <Input
              type="number"
              value={newPlayer.captain_id || ""}
              onChange={(e) =>
                setNewPlayer((prev: any) => ({
                  ...prev,
                  captain_id: e.target.value ? Number(e.target.value) : null,
                }))
              }
            />
          </FormControl>
          <FormControl mb={4}>
            <Checkbox
              isChecked={newPlayer.active || false}
              onChange={(e) =>
                setNewPlayer((prev: any) => ({ ...prev, active: e.target.checked }))
              }
            >
              Ativo
            </Checkbox>
          </FormControl>
        </ModalBody>
        <ModalFooter>
          <Button colorScheme="yellow" onClick={() => handleAddSave(logoFile)}>
            Adicionar
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export function DeleteTimerAlert({
  isOpen,
  onClose,
  cancelRef,
  handleDelete,
}: {
  isOpen: boolean;
  onClose: () => void;
  cancelRef: React.RefObject<any>;
  handleDelete: () => Promise<void>;
}) {
  return (
    <AlertDialog isOpen={isOpen} leastDestructiveRef={cancelRef} onClose={onClose} isCentered>
      <AlertDialogOverlay>
        <AlertDialogContent>
          <AlertDialogHeader fontSize="lg" fontWeight="bold">
            Confirmar Exclusão
          </AlertDialogHeader>
          <AlertDialogBody>
            Tem certeza que deseja excluir este Time? Essa ação não pode ser desfeita.
          </AlertDialogBody>
          <AlertDialogFooter>
            <Button colorScheme="yellow" ref={cancelRef} onClick={onClose}>
              Cancelar
            </Button>
            <Button
              colorScheme="red"
              ml={3}
              onClick={async () => {
                await handleDelete();
                onClose();
              }}
            >
              Deletar
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialogOverlay>
    </AlertDialog>
  );
}
