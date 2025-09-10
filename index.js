const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // 1) Criar registros nas tabelas principais
  const course = await prisma.course.create({ data: { name: 'Node.js Avançado' } });
  const moduleA = await prisma.module.create({ data: { title: 'Prisma ORM' } });

  // 2) Relacionar curso e módulo (tabela intermediária)
  await prisma.courseModule.create({
    data: { courseId: course.id, moduleId: moduleA.id },
  });

  // 3) Consultar com include
  const courses = await prisma.course.findMany({
    include: { modules: { include: { module: true } } },
  });
  console.log('Cursos com módulos relacionados:\n', JSON.stringify(courses, null, 2));

  // 4) Remover o vínculo da tabela intermediária
  await prisma.courseModule.delete({
    where: { courseId_moduleId: { courseId: course.id, moduleId: moduleA.id } },
  });

  const afterDelete = await prisma.course.findMany({
    include: { modules: { include: { module: true } } },
  });
  console.log('\nApós remover o vínculo:\n', JSON.stringify(afterDelete, null, 2));
}

main()
  .catch((e) => {
    console.error('Erro detectado:', e.message);
    console.error(e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });  