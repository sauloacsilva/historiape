import neilton from '../img/neilton.jpeg';
import saulo from '../img/saulo.jpg';

const team = [
  {
    name: 'José Neilton',
    degree: 'Mestre em História Social na Cultura Regional pela UFRPE',
    photo: neilton,
    bio: 'Sua formação em história social oferece uma perspectiva para investigar o cotidiano das comunidades pernambucanas. No Atlas, esse olhar aproxima os acontecimentos históricos das memórias, dos lugares e das práticas culturais da região.',
  },
  {
    name: 'Saulo Coimbra',
    degree: 'Mestre em Educação Matemática e Tecnológica pela UFPE',
    photo: saulo,
    bio: 'Educador e entusiasta das tecnologias aplicadas à educação, participa da idealização, da programação e da criação de conteúdo do Atlas. Trabalha para que estudantes possam explorar conexões entre territórios, personagens e acontecimentos em diferentes percursos de estudo.',
  },
];

export function AboutView() {
  return (
    <section className="max-w-4xl mx-auto px-5 py-10 space-y-6">
      <h1 className="font-black text-3xl">Sobre o projeto</h1>
      <p className="leading-relaxed">
        O Atlas Histórico de Pernambuco convida estudantes dos anos finais do Ensino Fundamental
        a investigar a história do estado. É possível partir de uma região no mapa, comparar
        acontecimentos na linha do tempo e conhecer as pessoas que ajudaram a transformar Pernambuco.
      </p>
      <h2 className="font-bold text-xl text-[#8B5E3C]">Equipe</h2>
      <div className="grid sm:grid-cols-2 gap-5">
        {team.map(person => (
          <article key={person.name} className="rounded-3xl border border-[#E2DBD0] bg-white/60 p-6 space-y-3">
            <img alt={person.name} src={person.photo} className="w-24 h-24 object-cover rounded-full" />
            <h3 className="text-lg font-bold">{person.name}</h3>
            <p className="text-sm font-semibold text-[#8B5E3C]">{person.degree}</p>
            <p className="text-sm leading-relaxed">{person.bio}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
