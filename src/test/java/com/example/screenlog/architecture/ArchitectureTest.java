package com.example.screenlog.architecture;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.core.importer.ImportOption;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RestController;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noFields;
import static com.tngtech.archunit.library.Architectures.layeredArchitecture;

class ArchitectureTest {
    private static final String BASE_PACKAGE = "com.example.screenlog";
    private static final String CONTROLLERS = BASE_PACKAGE + ".web.controller..";
    private static final String SERVICES = BASE_PACKAGE + ".service..";
    private static final String REPOSITORIES = BASE_PACKAGE + ".repository..";
    private static final String DOMAIN = BASE_PACKAGE + ".domain..";

    private static final JavaClasses APPLICATION_CLASSES = new ClassFileImporter()
            .withImportOption(ImportOption.Predefined.DO_NOT_INCLUDE_TESTS)
            .importPackages(BASE_PACKAGE);

    @Test
    void layeredArchitectureIsRespected() {
        layeredArchitecture()
                .consideringOnlyDependenciesInLayers()
                .layer("Controllers").definedBy(CONTROLLERS)
                .layer("Services").definedBy(SERVICES)
                .layer("Repositories").definedBy(REPOSITORIES)
                .layer("Domain").definedBy(DOMAIN)
                .whereLayer("Controllers").mayNotBeAccessedByAnyLayer()
                .whereLayer("Services").mayOnlyBeAccessedByLayers("Controllers")
                .whereLayer("Repositories").mayOnlyBeAccessedByLayers("Services")
                .whereLayer("Domain").mayOnlyBeAccessedByLayers("Controllers", "Services", "Repositories")
                .check(APPLICATION_CLASSES);
    }

    @Test
    void repositoryClassesHaveConsistentNames() {
        classes().that().resideInAPackage(REPOSITORIES)
                .should().haveSimpleNameEndingWith("Repository")
                .check(APPLICATION_CLASSES);
    }

    @Test
    void mvcControllersLiveInTheControllerPackage() {
        classes().that().areAnnotatedWith(Controller.class)
                .or().areAnnotatedWith(RestController.class)
                .should().resideInAPackage(CONTROLLERS)
                .check(APPLICATION_CLASSES);
    }

    @Test
    void servicesDoNotUseFieldInjection() {
        noFields().that().areDeclaredInClassesThat().resideInAPackage(SERVICES)
                .should().beAnnotatedWith(Autowired.class)
                .check(APPLICATION_CLASSES);
    }
}
