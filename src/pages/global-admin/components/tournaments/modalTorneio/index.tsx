import React from "react";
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
  AlertDialog,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
  Select
} from "@chakra-ui/react";
import { adminGlobalModalCloseButtonProps, adminGlobalModalContentProps, adminGlobalModalFooterProps, adminGlobalModalHeaderProps } from "../../../../../styles/adminGlobalModalStyles";

// Editar Torneio
export function EditTournamentModal({
  isOpen,
  onClose,
  selectedTournament,
  setSelectedTournament,
  handleSave,
  onDeleteAlertOpen,
}: {
  isOpen: boolean;
  onClose: () => void;
  selectedTournament: any;
  setSelectedTournament: React.Dispatch<React.SetStateAction<any>>;
  handleSave: () => Promise<void>;
  onDeleteAlertOpen: () => void;
}) {
  if (!selectedTournament) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent p={4} {...adminGlobalModalContentProps}>
        <ModalHeader borderTopRadius="lg" {...adminGlobalModalHeaderProps}>
          Editar Torneio
        </ModalHeader>
        <ModalCloseButton {...adminGlobalModalCloseButtonProps} />
        <ModalBody mt={4}>
          {[
            { name: "description", type: "text" },
            { name: "start_date", type: "date" },
            { name: "end_date", type: "date" },
            { name: "type", type: "text" },
            { name: "platform", type: "text" },
          ].map((field) => (
            <FormControl mb={4} key={field.name}>
              <FormLabel textTransform="capitalize">
                {field.name.replace("_", " ")}
              </FormLabel>
              <Input
                type={field.type}
                value={
                  field.type === "date" && selectedTournament[field.name]
                    ? selectedTournament[field.name].slice(0, 10)
                    : selectedTournament[field.name] || ""
                }
                onChange={(e) =>
                  setSelectedTournament((prev: any) => ({
                    ...prev,
                    [field.name]: e.target.value,
                  }))
                }
              />
            </FormControl>
          ))}

          {/* Campo STATUS como Select */}
          <FormControl mb={4}>
            <FormLabel>Status</FormLabel>
            <Select
              placeholder="Selecione o status"
              value={selectedTournament.status || ""}
              onChange={(e) =>
                setSelectedTournament((prev: any) => ({
                  ...prev,
                  status: e.target.value,
                }))
              }
            >
              <option value="ativo">Ativo</option>
              <option value="em andamento">Em andamento</option>
              <option value="encerrado">Encerrado</option>
            </Select>
          </FormControl>
        </ModalBody>

        <ModalFooter gap={3} {...adminGlobalModalFooterProps}>
          <Button bg="#EAC53E" color="#07111D" _hover={{ bg: "#F2D35D" }} onClick={handleSave}>
            Salvar
          </Button>
          <Button colorScheme="red" onClick={onDeleteAlertOpen}>
            Deletar Torneio
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

// Adicionar Torneio
export function AddTournamentModal({
  isOpen,
  onClose,
  newTournament,
  setNewTournament,
  handleAddSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  newTournament: any;
  setNewTournament: React.Dispatch<React.SetStateAction<any>>;
  handleAddSave: () => Promise<void>;
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent p={4} {...adminGlobalModalContentProps}>
        <ModalHeader borderTopRadius="lg" {...adminGlobalModalHeaderProps}>
          Adicionar Torneio
        </ModalHeader>
        <ModalCloseButton {...adminGlobalModalCloseButtonProps} />
        <ModalBody mt={4}>
          {[
            { name: "description", type: "text" },
            { name: "start_date", type: "date" },
            { name: "end_date", type: "date" },
            { name: "type", type: "text" },
            { name: "platform", type: "text" },
          ].map((field) => (
            <FormControl mb={4} key={field.name}>
              <FormLabel textTransform="capitalize">
                {field.name.replace("_", " ")}
              </FormLabel>
              <Input
                type={field.type}
                value={newTournament[field.name] || ""}
                onChange={(e) =>
                  setNewTournament((prev: any) => ({
                    ...prev,
                    [field.name]: e.target.value,
                  }))
                }
              />
            </FormControl>
          ))}

          {/* Campo STATUS como Select */}
          <FormControl mb={4}>
            <FormLabel>Status</FormLabel>
            <Select
              placeholder="Selecione o status"
              value={newTournament.status || ""}
              onChange={(e) =>
                setNewTournament((prev: any) => ({
                  ...prev,
                  status: e.target.value,
                }))
              }
            >
              <option value="ativo">Ativo</option>
              <option value="em andamento">Em andamento</option>
              <option value="encerrado">Encerrado</option>
            </Select>
          </FormControl>
        </ModalBody>

        <ModalFooter {...adminGlobalModalFooterProps}>
          <Button bg="#EAC53E" color="#07111D" _hover={{ bg: "#F2D35D" }} onClick={handleAddSave}>
            Adicionar
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

// Confirmação de Exclusão
export function DeleteTournamentAlert({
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
        <AlertDialogContent {...adminGlobalModalContentProps}>
          <AlertDialogHeader fontSize="lg" fontWeight="bold" {...adminGlobalModalHeaderProps}>
            Confirmar Exclusão
          </AlertDialogHeader>
          <AlertDialogBody>
            Tem certeza que deseja excluir este Torneio? Essa ação não pode ser desfeita.
          </AlertDialogBody>
          <AlertDialogFooter {...adminGlobalModalFooterProps}>
            <Button variant="outline" color="#EAC53E" borderColor="#EAC53E" _hover={{ bg: "rgba(234, 197, 62, 0.1)" }} ref={cancelRef} onClick={onClose}>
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
